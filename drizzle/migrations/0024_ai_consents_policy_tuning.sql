ALTER POLICY "People read their own AI consents" ON public.ai_consents USING ((select auth.uid()) = user_id);
ALTER POLICY "People give their own AI consents" ON public.ai_consents WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "People renew their own AI consents" ON public.ai_consents USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "People withdraw their own AI consents" ON public.ai_consents USING ((select auth.uid()) = user_id);