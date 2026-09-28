DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['dietary_tags','nura_additives','nura_category_mapping','nura_irish_products','nura_product_additives','nura_product_allergens','nura_product_ingredients','nura_product_nutrition','nura_products','product_recommendations','products','recommendation_categories','recommendation_product_ingredients','recommendation_product_nutrition','recommendation_product_retailers','recommendation_product_tags','recommendation_products','recommendation_reason_templates','recommendation_rules','recommendation_settings']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', t || '_select_public', t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL)', t || '_select_signed_in', t);
    EXECUTE format('REVOKE SELECT ON public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT ON public.%I TO authenticated', t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Anyone can send a contact message" ON public.contact_messages;
CREATE POLICY "Signed-in users can send a contact message" ON public.contact_messages
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
REVOKE INSERT ON public.contact_messages FROM anon;
GRANT INSERT ON public.contact_messages TO authenticated;