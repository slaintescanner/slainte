-- Public read of the shared product cache
GRANT SELECT ON public.products TO anon;
GRANT ALL ON public.products TO service_role;

DROP POLICY IF EXISTS products_select_authenticated ON public.products;
CREATE POLICY products_select_public
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

-- Harden the signup trigger helper
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM anon;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM authenticated;
ALTER FUNCTION public.handle_new_user() SET search_path = public;