CREATE TABLE public.assistant_usage (
  user_id uuid NOT NULL,
  day date NOT NULL,
  used integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
GRANT SELECT ON public.assistant_usage TO authenticated;
GRANT ALL ON public.assistant_usage TO service_role;
ALTER TABLE public.assistant_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own usage: read" ON public.assistant_usage FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

-- Takes one of today's messages, or answers false when they are all used. One statement, so two sends at once cannot both take the last one.
CREATE FUNCTION public.claim_assistant_message(_user_id uuid, _day date, _limit integer)
RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path = public AS $$
  WITH taken AS (
    INSERT INTO public.assistant_usage AS u (user_id, day, used) VALUES (_user_id, _day, 1)
    ON CONFLICT (user_id, day) DO UPDATE SET used = u.used + 1 WHERE u.used < _limit
    RETURNING used
  )
  SELECT EXISTS (SELECT 1 FROM taken);
$$;
-- Gives a message back when no answer came.
CREATE FUNCTION public.release_assistant_message(_user_id uuid, _day date)
RETURNS void LANGUAGE sql SECURITY INVOKER SET search_path = public AS $$
  UPDATE public.assistant_usage SET used = GREATEST(used - 1, 0) WHERE user_id = _user_id AND day = _day;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_assistant_message(uuid, date, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.release_assistant_message(uuid, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_assistant_message(uuid, date, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_assistant_message(uuid, date) TO service_role;

ALTER TABLE public.subscriptions ADD COLUMN store text NOT NULL DEFAULT 'web';
COMMENT ON COLUMN public.subscriptions.store IS 'Where it was bought: web (website checkout or gift) or apple. An Apple row keys on apple_<transaction id> in stripe_subscription_id.';

CREATE TABLE public.shopping_list_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop text NOT NULL,
  name text NOT NULL,
  brand text,
  score integer,
  url text NOT NULL,
  month date NOT NULL
);
COMMENT ON TABLE public.shopping_list_products IS 'Products from the shopping lists of deleted accounts. Holds no person, list or exact time.';
GRANT ALL ON public.shopping_list_products TO service_role;
ALTER TABLE public.shopping_list_products ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.offline_packs (
  version integer PRIMARY KEY,
  status text NOT NULL DEFAULT 'test' CHECK (status IN ('test', 'live', 'retired')),
  item_count integer NOT NULL,
  bytes integer NOT NULL,
  sha256 text NOT NULL,
  path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.offline_packs IS 'Offline Scanning product packs. test: admins only. live: every member.';
GRANT ALL ON public.offline_packs TO service_role;
ALTER TABLE public.offline_packs ENABLE ROW LEVEL SECURITY;