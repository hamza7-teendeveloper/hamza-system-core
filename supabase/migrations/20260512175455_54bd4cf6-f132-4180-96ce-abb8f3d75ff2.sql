-- ─── 1. Extend subscriptions ──────────────────────────────────────────
ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS stripe_customer_id text,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS current_period_start timestamptz,
  ADD COLUMN IF NOT EXISTS cancel_at_period_end boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS billing_provider text NOT NULL DEFAULT 'mock',
  ADD COLUMN IF NOT EXISTS seats integer NOT NULL DEFAULT 1;

ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_plan_check;
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_plan_check
  CHECK (plan IN ('free','pro','premium','team','enterprise'));

ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_status_check;
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_status_check
  CHECK (status IN ('active','trialing','past_due','canceled','incomplete'));

ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_provider_check;
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_provider_check
  CHECK (billing_provider IN ('mock','stripe'));

CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_user_id_key ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS subscriptions_status_idx ON public.subscriptions(status);

-- Update default daily_limit for the free plan
UPDATE public.subscriptions SET daily_limit = 15 WHERE plan = 'free' AND daily_limit = 50;
ALTER TABLE public.subscriptions ALTER COLUMN daily_limit SET DEFAULT 15;

-- Indexes for usage_logs
CREATE INDEX IF NOT EXISTS usage_logs_user_day_idx
  ON public.usage_logs(user_id, created_at);

-- ─── 2. feature_access ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.feature_access (
  plan text PRIMARY KEY,
  features text[] NOT NULL DEFAULT '{}',
  daily_limit integer NOT NULL,
  monthly_price_cents integer NOT NULL DEFAULT 0,
  display_name text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.feature_access ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "feature_access read all" ON public.feature_access;
CREATE POLICY "feature_access read all" ON public.feature_access FOR SELECT USING (true);

INSERT INTO public.feature_access (plan, display_name, daily_limit, monthly_price_cents, features) VALUES
  ('free',       'Free',       15,    0, ARRAY[]::text[]),
  ('pro',        'Pro',        30, 1200, ARRAY['premium_generation_speed','advanced_memory']),
  ('premium',    'Premium',   100, 2500, ARRAY['premium_ai_models','priority_routing','advanced_memory','premium_generation_speed']),
  ('team',       'Team',      300, 7900, ARRAY['premium_ai_models','priority_routing','advanced_memory','premium_generation_speed','team_workspace']),
  ('enterprise', 'Enterprise',1000,    0, ARRAY['premium_ai_models','priority_routing','advanced_memory','premium_generation_speed','team_workspace','enterprise_tools'])
ON CONFLICT (plan) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  daily_limit  = EXCLUDED.daily_limit,
  monthly_price_cents = EXCLUDED.monthly_price_cents,
  features = EXCLUDED.features,
  updated_at = now();

-- ─── 3. team workspaces (placeholders for team plan) ──────────────────
CREATE TABLE IF NOT EXISTS public.team_workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL DEFAULT 'My team',
  pooled_daily_limit integer NOT NULL DEFAULT 300,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS team_workspaces_owner_idx ON public.team_workspaces(owner_id);
ALTER TABLE public.team_workspaces ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.team_workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner','admin','member')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(workspace_id, user_id)
);
CREATE INDEX IF NOT EXISTS team_members_user_idx ON public.team_members(user_id);
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- helper to avoid recursive RLS
CREATE OR REPLACE FUNCTION public.is_team_member(_user_id uuid, _workspace_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT EXISTS (SELECT 1 FROM public.team_members WHERE user_id=_user_id AND workspace_id=_workspace_id);
$$;

DROP POLICY IF EXISTS "team_workspaces: owner all" ON public.team_workspaces;
CREATE POLICY "team_workspaces: owner all" ON public.team_workspaces
  FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "team_workspaces: members read" ON public.team_workspaces;
CREATE POLICY "team_workspaces: members read" ON public.team_workspaces
  FOR SELECT TO authenticated USING (public.is_team_member(auth.uid(), id));

DROP POLICY IF EXISTS "team_members: read own workspaces" ON public.team_members;
CREATE POLICY "team_members: read own workspaces" ON public.team_members
  FOR SELECT TO authenticated USING (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.team_workspaces w WHERE w.id = workspace_id AND w.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "team_members: owner manage" ON public.team_members;
CREATE POLICY "team_members: owner manage" ON public.team_members
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM public.team_workspaces w WHERE w.id = workspace_id AND w.owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.team_workspaces w WHERE w.id = workspace_id AND w.owner_id = auth.uid())
  );

-- ─── 4. Atomic quota consumption ──────────────────────────────────────
CREATE OR REPLACE FUNCTION public.consume_quota(_user_id uuid, _model text, _chat_id uuid DEFAULT NULL, _assistant_type text DEFAULT 'general')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit int;
  v_used  int;
BEGIN
  SELECT daily_limit INTO v_limit FROM public.subscriptions WHERE user_id = _user_id FOR UPDATE;
  IF v_limit IS NULL THEN
    INSERT INTO public.subscriptions (user_id, plan, status, daily_limit)
    VALUES (_user_id, 'free', 'active', 15)
    ON CONFLICT (user_id) DO NOTHING
    RETURNING daily_limit INTO v_limit;
    IF v_limit IS NULL THEN
      SELECT daily_limit INTO v_limit FROM public.subscriptions WHERE user_id = _user_id;
    END IF;
  END IF;

  SELECT COALESCE(SUM(message_count),0)::int INTO v_used
  FROM public.usage_logs
  WHERE user_id = _user_id AND created_at >= date_trunc('day', now());

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object('allowed', false, 'used', v_used, 'limit', v_limit);
  END IF;

  INSERT INTO public.usage_logs (user_id, chat_id, model, assistant_type, message_count)
  VALUES (_user_id, _chat_id, _model, _assistant_type, 1);

  RETURN jsonb_build_object('allowed', true, 'used', v_used + 1, 'limit', v_limit);
END;
$$;

-- ─── 5. Combined billing state ────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.get_billing_state(_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sub record;
  v_used int;
  v_features text[];
BEGIN
  SELECT plan, status, daily_limit, current_period_end, cancel_at_period_end, billing_provider, stripe_customer_id, seats
    INTO v_sub FROM public.subscriptions WHERE user_id = _user_id;

  IF v_sub IS NULL THEN
    RETURN jsonb_build_object('plan','free','status','active','daily_limit',15,'used_today',0,'features', ARRAY[]::text[]);
  END IF;

  SELECT COALESCE(SUM(message_count),0)::int INTO v_used
  FROM public.usage_logs WHERE user_id = _user_id AND created_at >= date_trunc('day', now());

  SELECT features INTO v_features FROM public.feature_access WHERE plan = v_sub.plan;

  RETURN jsonb_build_object(
    'plan', v_sub.plan,
    'status', v_sub.status,
    'daily_limit', v_sub.daily_limit,
    'used_today', v_used,
    'current_period_end', v_sub.current_period_end,
    'cancel_at_period_end', v_sub.cancel_at_period_end,
    'billing_provider', v_sub.billing_provider,
    'stripe_customer_id', v_sub.stripe_customer_id,
    'seats', v_sub.seats,
    'features', COALESCE(v_features, ARRAY[]::text[])
  );
END;
$$;

-- ─── 6. Updated new-user trigger (free plan, 15/day) ──────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));

  INSERT INTO public.subscriptions (user_id, plan, status, daily_limit, billing_provider)
  VALUES (NEW.id, 'free', 'active', 15, 'mock')
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();