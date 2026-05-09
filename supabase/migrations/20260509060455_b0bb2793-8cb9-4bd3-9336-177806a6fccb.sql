
-- Set search_path on trigger function
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

-- Make get_today_usage SECURITY INVOKER (RLS already restricts rows)
CREATE OR REPLACE FUNCTION public.get_today_usage(_user_id UUID)
RETURNS INTEGER LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT COALESCE(SUM(message_count), 0)::int
  FROM public.usage_logs
  WHERE user_id = _user_id
    AND created_at >= date_trunc('day', now());
$$;

-- handle_new_user must remain SECURITY DEFINER (called by auth trigger),
-- but revoke direct EXECUTE from API roles.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
