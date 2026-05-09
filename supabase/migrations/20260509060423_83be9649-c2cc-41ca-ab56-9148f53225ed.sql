
-- =========================
-- Profiles
-- =========================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles: select own" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Profiles: insert own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Profiles: update own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- =========================
-- AI Providers (catalog, public read)
-- =========================
CREATE TABLE public.ai_providers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  vendor TEXT,
  category TEXT NOT NULL,
  tier TEXT NOT NULL DEFAULT 'free',
  model_tag TEXT,
  description TEXT,
  accent_from TEXT,
  accent_to TEXT,
  mark TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "AI providers: read for everyone" ON public.ai_providers FOR SELECT TO anon, authenticated USING (true);

-- =========================
-- Chats
-- =========================
CREATE TABLE public.chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New chat',
  model TEXT NOT NULL DEFAULT 'claude-sonnet-4',
  assistant_type TEXT NOT NULL DEFAULT 'general',
  provider_id TEXT REFERENCES public.ai_providers(id) ON DELETE SET NULL,
  pinned BOOLEAN NOT NULL DEFAULT false,
  system_context TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX chats_user_updated_idx ON public.chats(user_id, updated_at DESC);
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Chats: own rows all" ON public.chats FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =========================
-- Messages
-- =========================
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user','assistant','system')),
  content TEXT NOT NULL,
  model TEXT,
  assistant_type TEXT,
  system_context TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX messages_chat_created_idx ON public.messages(chat_id, created_at);
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Messages: own rows all" ON public.messages FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- =========================
-- Subscriptions
-- =========================
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active',
  daily_limit INTEGER NOT NULL DEFAULT 50,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Subscriptions: select own" ON public.subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Subscriptions: insert own" ON public.subscriptions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Subscriptions: update own" ON public.subscriptions FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- =========================
-- Usage logs
-- =========================
CREATE TABLE public.usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chat_id UUID REFERENCES public.chats(id) ON DELETE SET NULL,
  model TEXT,
  assistant_type TEXT,
  message_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX usage_logs_user_created_idx ON public.usage_logs(user_id, created_at DESC);
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Usage: select own" ON public.usage_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Usage: insert own" ON public.usage_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- =========================
-- updated_at triggers
-- =========================
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TRIGGER profiles_set_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER chats_set_updated BEFORE UPDATE ON public.chats
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER subs_set_updated BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- =========================
-- New user handler: create profile + free subscription
-- =========================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  INSERT INTO public.subscriptions (user_id, plan, status, daily_limit)
  VALUES (NEW.id, 'free', 'active', 50)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================
-- Daily usage helper (RPC)
-- =========================
CREATE OR REPLACE FUNCTION public.get_today_usage(_user_id UUID)
RETURNS INTEGER LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(SUM(message_count), 0)::int
  FROM public.usage_logs
  WHERE user_id = _user_id
    AND created_at >= date_trunc('day', now());
$$;

-- =========================
-- Seed providers (subset; UI keeps full registry)
-- =========================
INSERT INTO public.ai_providers (id, name, vendor, category, tier, model_tag, description, mark, featured) VALUES
  ('claude-sonnet-4', 'Claude Sonnet 4', 'Anthropic', 'general', 'free', 'sonnet-4', 'Balanced reasoning + writing.', 'C', true),
  ('gpt-5', 'GPT-5', 'OpenAI', 'general', 'pro', 'gpt-5', 'Flagship multimodal reasoning.', 'G', true),
  ('gemini-2.5-pro', 'Gemini 2.5 Pro', 'Google', 'general', 'free', 'gemini-2.5-pro', 'Long context multimodal.', 'g', true),
  ('perplexity-sonar', 'Perplexity Sonar', 'Perplexity', 'research', 'free', 'sonar-pro', 'Live web research.', 'P', false),
  ('grok-3', 'Grok 3', 'xAI', 'general', 'pro', 'grok-3', 'Real-time + reasoning.', 'X', false)
ON CONFLICT (id) DO NOTHING;
