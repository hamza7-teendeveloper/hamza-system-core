
-- Bump team daily limit to 500
UPDATE public.feature_access
SET daily_limit = 500, updated_at = now()
WHERE plan = 'team';

-- Insert Business plan (between team and enterprise)
INSERT INTO public.feature_access (plan, display_name, monthly_price_cents, daily_limit, features, updated_at)
VALUES (
  'business',
  'Business',
  19900,
  2500,
  ARRAY['premium_ai_models','priority_routing','advanced_memory','premium_generation_speed','team_workspace','workspace_analytics','api_access']::text[],
  now()
)
ON CONFLICT (plan) DO UPDATE
SET daily_limit = EXCLUDED.daily_limit,
    monthly_price_cents = EXCLUDED.monthly_price_cents,
    features = EXCLUDED.features,
    display_name = EXCLUDED.display_name,
    updated_at = now();

-- Sync any existing user subs on team plan to the new daily limit
UPDATE public.subscriptions
SET daily_limit = 500, updated_at = now()
WHERE plan = 'team' AND daily_limit < 500;
