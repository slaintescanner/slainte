CREATE TABLE public.workout_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  day date NOT NULL,
  workout text NOT NULL CHECK (char_length(workout) BETWEEN 1 AND 40),
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'completed', 'skipped')),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX workout_entries_user_day ON public.workout_entries (user_id, day);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.workout_entries TO authenticated;
GRANT ALL ON public.workout_entries TO service_role;

ALTER TABLE public.workout_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read their own workouts" ON public.workout_entries
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Members add their own workouts" ON public.workout_entries
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members change their own workouts" ON public.workout_entries
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Members delete their own workouts" ON public.workout_entries
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));