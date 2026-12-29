ALTER TABLE public.walks
  ADD COLUMN client_id uuid,
  ADD COLUMN title text,
  ADD COLUMN place text,
  ADD COLUMN moving_s integer,
  ADD COLUMN elevation_gain_m integer,
  ADD COLUMN new_ground_m integer NOT NULL DEFAULT 0,
  ADD COLUMN splits jsonb,
  ADD COLUMN elevation jsonb;

UPDATE public.walks SET moving_s = duration_s WHERE moving_s IS NULL;

CREATE UNIQUE INDEX walks_user_client_idx ON public.walks (user_id, client_id) WHERE client_id IS NOT NULL;

CREATE TABLE public.walk_cells (
  user_id uuid NOT NULL,
  cell text NOT NULL,
  walk_id uuid NOT NULL REFERENCES public.walks(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, cell)
);
CREATE INDEX walk_cells_walk_idx ON public.walk_cells (walk_id);
GRANT SELECT ON public.walk_cells TO authenticated;
GRANT ALL ON public.walk_cells TO service_role;
ALTER TABLE public.walk_cells ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People read their own explored ground" ON public.walk_cells FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.walk_settings (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  weekly_goal_m integer NOT NULL DEFAULT 20000,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT walk_settings_goal_check CHECK (weekly_goal_m BETWEEN 1000 AND 500000)
);
GRANT SELECT ON public.walk_settings TO authenticated;
GRANT ALL ON public.walk_settings TO service_role;
ALTER TABLE public.walk_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People read their own walk settings" ON public.walk_settings FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.walk_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  walk_id uuid NOT NULL REFERENCES public.walks(id) ON DELETE CASCADE,
  path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX walk_photos_walk_idx ON public.walk_photos (walk_id);
CREATE INDEX walk_photos_user_idx ON public.walk_photos (user_id, created_at DESC, id);
GRANT SELECT ON public.walk_photos TO authenticated;
GRANT ALL ON public.walk_photos TO service_role;
ALTER TABLE public.walk_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People read their own walk photos" ON public.walk_photos FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.irish_words_seen (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  word_id text NOT NULL,
  walk_id uuid REFERENCES public.walks(id) ON DELETE SET NULL,
  outcome text NOT NULL DEFAULT 'offered',
  place text,
  created_at timestamptz NOT NULL DEFAULT now(),
  answered_at timestamptz,
  PRIMARY KEY (user_id, word_id),
  CONSTRAINT irish_words_seen_outcome_check CHECK (outcome IN ('offered', 'correct', 'wrong', 'skipped'))
);
CREATE UNIQUE INDEX irish_words_seen_walk_idx ON public.irish_words_seen (user_id, walk_id) WHERE walk_id IS NOT NULL;
CREATE INDEX irish_words_seen_walk_fk_idx ON public.irish_words_seen (walk_id);
GRANT SELECT ON public.irish_words_seen TO authenticated;
GRANT ALL ON public.irish_words_seen TO service_role;
ALTER TABLE public.irish_words_seen ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People read their own Irish words" ON public.irish_words_seen FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE FUNCTION public.my_walk_stats() RETURNS jsonb
LANGUAGE sql STABLE SET search_path = '' AS $$
  WITH w AS (
    SELECT distance_m, new_ground_m, is_loop, area_m2, county, (started_at AT TIME ZONE 'Europe/Dublin')::date AS d
    FROM public.walks WHERE user_id = (select auth.uid())
  ),
  now_ie AS (SELECT (now() AT TIME ZONE 'Europe/Dublin') AS n),
  wk AS (SELECT date_trunc('week', n)::date AS s, n::date AS t FROM now_ie)
  SELECT jsonb_build_object(
    'walks', (SELECT count(*) FROM w),
    'distanceM', (SELECT coalesce(sum(distance_m), 0) FROM w),
    'uniqueM', (SELECT coalesce(sum(new_ground_m), 0) FROM w),
    'loops', (SELECT count(*) FROM w WHERE is_loop),
    'areaM2', (SELECT coalesce(sum(area_m2) FILTER (WHERE is_loop), 0) FROM w),
    'counties', (SELECT coalesce(jsonb_agg(DISTINCT county) FILTER (WHERE county IS NOT NULL), '[]'::jsonb) FROM w),
    'today', (SELECT to_char(t, 'YYYY-MM-DD') FROM wk),
    'todayM', (SELECT coalesce(sum(distance_m), 0) FROM w, wk WHERE w.d = wk.t),
    'week', (SELECT jsonb_agg(coalesce(x.m, 0) ORDER BY i) FROM generate_series(0, 6) AS i
             LEFT JOIN (SELECT d, sum(distance_m) AS m FROM w GROUP BY d) x ON x.d = (SELECT s FROM wk) + i),
    'days', (SELECT coalesce(jsonb_agg(to_char(q.d, 'YYYY-MM-DD') ORDER BY q.d DESC), '[]'::jsonb)
             FROM (SELECT DISTINCT d FROM w ORDER BY d DESC LIMIT 400) q)
  );
$$;
REVOKE EXECUTE ON FUNCTION public.my_walk_stats() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_walk_stats() TO authenticated, service_role;