REVOKE ALL ON public.saved_recipes FROM authenticated, anon;
GRANT SELECT (id, user_id), DELETE ON public.saved_recipes TO authenticated;