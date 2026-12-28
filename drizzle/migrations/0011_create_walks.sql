CREATE TABLE public.walks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  started_at timestamptz NOT NULL,
  ended_at timestamptz NOT NULL,
  distance_m integer NOT NULL,
  duration_s integer NOT NULL,
  is_loop boolean NOT NULL DEFAULT false,
  area_m2 integer NOT NULL DEFAULT 0,
  county text,
  path jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX walks_user_started_idx ON public.walks (user_id, started_at DESC, id);

GRANT SELECT, INSERT, DELETE ON public.walks TO authenticated;
GRANT ALL ON public.walks TO service_role;

ALTER TABLE public.walks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "People read their own walks" ON public.walks
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "People add their own walks" ON public.walks
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "People delete their own walks" ON public.walks
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.my_walk_totals()
RETURNS TABLE (walks bigint, distance_m bigint, loops bigint, area_m2 bigint, counties text[])
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
  SELECT count(*),
         coalesce(sum(w.distance_m), 0),
         count(*) FILTER (WHERE w.is_loop),
         coalesce(sum(w.area_m2) FILTER (WHERE w.is_loop), 0),
         coalesce(array_agg(DISTINCT w.county) FILTER (WHERE w.county IS NOT NULL), '{}')
  FROM public.walks w
  WHERE w.user_id = (select auth.uid());
$$;

REVOKE ALL ON FUNCTION public.my_walk_totals() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_walk_totals() TO authenticated, service_role;