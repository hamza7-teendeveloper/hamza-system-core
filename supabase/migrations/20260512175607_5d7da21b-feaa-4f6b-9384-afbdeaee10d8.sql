-- Drop old signatures
DROP FUNCTION IF EXISTS public.consume_quota(uuid, text, uuid, text);
DROP FUNCTION IF EXISTS public.get_billing_state(uuid);

-- Recreate consume_quota using auth.uid()
CREATE OR REPLACE FUNCTION public.consume_quota(_model text, _chat_id uuid DEFAULT NULL, _assistant_type text DEFAULT 'general')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid   uuid := auth.uid();
  v_limit int;
  v_used  int;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT daily_limit INTO v_limit FROM public.subscriptions WHERE user_id = v_uid FOR UPDATE;
  IF v_limit IS NULL THEN
    INSERT INTO public.subscriptions (user_id, plan, status, daily_limit)
    VALUES (v_uid, 'free', 'active', 15)
    ON CONFLICT (user_id) DO NOTHING
    RETURNING daily_limit INTO v_limit;
    IF v_limit IS NULL THEN
      SELECT daily_limit INTO v_limit FROM public.subscriptions WHERE user_id = v_uid;
    END IF;
  END IF;

  SELECT COALESCE(SUM(message_count),0)::int INTO v_used
  FROM public.usage_logs
  WHERE user_id = v_uid AND created_at >= date_trunc('day', now());

  IF v_used >= v_limit THEN
    RETURN jsonb_build_object('allowed', false, 'used', v_used, 'limit', v_limit);
  END IF;

  INSERT INTO public.usage_logs (user_id, chat_id, model, assistant_type, message_count)
  VALUES (v_uid, _chat_id, _model, _assistant_type, 1);

  RETURN jsonb_build_object('allowed', true, 'used', v_used + 1, 'limit', v_limit);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_quota(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_quota(text, uuid, text) TO authenticated;

-- Recreate get_billing_state using auth.uid()
CREATE OR REPLACE FUNCTION public.get_billing_state()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_sub record;
  v_used int;
  v_features text[];
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT plan, status, daily_limit, current_period_end, cancel_at_period_end, billing_provider, stripe_customer_id, seats
    INTO v_sub FROM public.subscriptions WHERE user_id = v_uid;

  IF v_sub IS NULL THEN
    RETURN jsonb_build_object('plan','free','status','active','daily_limit',15,'used_today',0,'features', ARRAY[]::text[]);
  END IF;

  SELECT COALESCE(SUM(message_count),0)::int INTO v_used
  FROM public.usage_logs WHERE user_id = v_uid AND created_at >= date_trunc('day', now());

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

REVOKE ALL ON FUNCTION public.get_billing_state() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_billing_state() TO authenticated;