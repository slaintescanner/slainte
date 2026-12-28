DROP POLICY "People add their own walks" ON public.walks;
REVOKE INSERT ON public.walks FROM authenticated;