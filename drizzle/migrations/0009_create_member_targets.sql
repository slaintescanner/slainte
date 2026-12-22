CREATE TABLE public.member_targets (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  sex text NOT NULL,
  age integer NOT NULL,
  height_cm numeric(5,1) NOT NULL,
  weight_kg numeric(5,1) NOT NULL,
  activity text NOT NULL,
  goal text NOT NULL,
  meals integer NOT NULL DEFAULT 4,
  calories integer NOT NULL,
  protein_g integer NOT NULL,
  carbs_g integer NOT NULL,
  fat_g integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_targets TO authenticated;
GRANT ALL ON public.member_targets TO service_role;

ALTER TABLE public.member_targets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read their own targets" ON public.member_targets
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Members add their own targets" ON public.member_targets
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members change their own targets" ON public.member_targets
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members delete their own targets" ON public.member_targets
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));