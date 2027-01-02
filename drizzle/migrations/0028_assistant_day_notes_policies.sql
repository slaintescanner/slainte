DROP POLICY "Members read their own day notes" ON public.assistant_day_notes;
DROP POLICY "Members delete their own day notes" ON public.assistant_day_notes;

CREATE POLICY "Members read their own day notes" ON public.assistant_day_notes
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE POLICY "Members delete their own day notes" ON public.assistant_day_notes
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));