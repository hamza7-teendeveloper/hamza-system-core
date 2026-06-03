-- 1. Remove dangerous UPDATE policy on subscriptions
DROP POLICY IF EXISTS "Subscriptions: update own" ON public.subscriptions;

-- 2. Remove client INSERT access on usage_logs; consume_quota (SECURITY DEFINER) handles it
DROP POLICY IF EXISTS "Usage: insert own" ON public.usage_logs;

-- 3. Prevent negative / zero message_count to defeat quota deflation attacks
ALTER TABLE public.usage_logs
  ADD CONSTRAINT usage_logs_message_count_positive CHECK (message_count > 0);

-- 4. Strengthen profiles UPDATE policy with explicit WITH CHECK
DROP POLICY IF EXISTS "Profiles: update own" ON public.profiles;
CREATE POLICY "Profiles: update own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
