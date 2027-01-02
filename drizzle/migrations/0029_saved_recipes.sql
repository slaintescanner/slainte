CREATE TABLE public.saved_recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  title_key text NOT NULL,
  minutes integer NOT NULL,
  servings integer NOT NULL,
  ingredients jsonb NOT NULL,
  steps jsonb NOT NULL,
  per_serving jsonb NOT NULL,
  source jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, title_key)
);
CREATE INDEX saved_recipes_user_created_idx ON public.saved_recipes (user_id, created_at DESC, id);
GRANT SELECT, DELETE ON public.saved_recipes TO authenticated;
GRANT ALL ON public.saved_recipes TO service_role;
ALTER TABLE public.saved_recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "People read their own recipes" ON public.saved_recipes FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "People remove their own recipes" ON public.saved_recipes FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);