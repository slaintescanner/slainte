GRANT SELECT (id, user_id) ON public.workout_entries TO authenticated;
GRANT SELECT (user_id) ON public.member_targets TO authenticated;

CREATE POLICY "Members find their own workouts to delete" ON public.workout_entries
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Members find their own targets to delete" ON public.member_targets
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));