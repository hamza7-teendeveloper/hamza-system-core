REVOKE ALL ON FUNCTION public.consume_quota(uuid, text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_quota(uuid, text, uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.get_billing_state(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_billing_state(uuid) TO authenticated;

REVOKE ALL ON FUNCTION public.is_team_member(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_team_member(uuid, uuid) TO authenticated;