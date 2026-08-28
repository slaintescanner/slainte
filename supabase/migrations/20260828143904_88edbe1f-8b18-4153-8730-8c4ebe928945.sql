CREATE TABLE IF NOT EXISTS public.nura_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barcode text NOT NULL UNIQUE,
  original_scanned_code text,
  product_name text,
  generic_name text,
  brand text,
  brands text,
  product_image_url text,
  product_image_small_url text,
  category text,
  category_confidence text,
  categories text,
  subcategory text,
  countries text,
  countries_tags text,
  ingredients_raw text,
  ingredients_normalised text,
  ingredients_count integer NOT NULL DEFAULT 0,
  additives_count integer NOT NULL DEFAULT 0,
  allergens text,
  traces text,
  nova_group integer,
  source_nutrition_grade text,
  data_quality_score integer CHECK (data_quality_score BETWEEN 0 AND 100),
  data_completeness text,
  source text NOT NULL DEFAULT 'openfoodfacts',
  source_product_id text,
  source_url text,
  source_last_updated timestamptz,
  source_schema_version text,
  source_license text,
  source_attribution text,
  nura_last_checked timestamptz,
  ingredients_hash text,
  nutrition_hash text,
  product_changed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_nura_products_barcode ON public.nura_products(barcode);
CREATE INDEX IF NOT EXISTS idx_nura_products_category ON public.nura_products(category);
CREATE INDEX IF NOT EXISTS idx_nura_products_brand ON public.nura_products(brand);

GRANT SELECT ON public.nura_products TO anon, authenticated;
GRANT ALL ON public.nura_products TO service_role;
ALTER TABLE public.nura_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_products_select_public ON public.nura_products FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.nura_product_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.nura_products(id) ON DELETE CASCADE,
  position integer NOT NULL,
  raw_text text,
  normalised_name text,
  percentage numeric,
  percentage_is_estimated boolean NOT NULL DEFAULT false,
  is_additive boolean NOT NULL DEFAULT false,
  e_number text,
  parent_ingredient text,
  compound_group text,
  source_confidence text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, position)
);

CREATE INDEX IF NOT EXISTS idx_nura_product_ingredients_product ON public.nura_product_ingredients(product_id);
GRANT SELECT ON public.nura_product_ingredients TO anon, authenticated;
GRANT ALL ON public.nura_product_ingredients TO service_role;
ALTER TABLE public.nura_product_ingredients ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_product_ingredients_select_public ON public.nura_product_ingredients FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.nura_product_additives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.nura_products(id) ON DELETE CASCADE,
  e_number text NOT NULL,
  ingredient_position integer,
  detection_method text,
  detection_confidence text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, e_number)
);

CREATE INDEX IF NOT EXISTS idx_nura_product_additives_product ON public.nura_product_additives(product_id);
GRANT SELECT ON public.nura_product_additives TO anon, authenticated;
GRANT ALL ON public.nura_product_additives TO service_role;
ALTER TABLE public.nura_product_additives ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_product_additives_select_public ON public.nura_product_additives FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.nura_product_nutrition (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL UNIQUE REFERENCES public.nura_products(id) ON DELETE CASCADE,
  energy_kj_100g numeric,
  energy_kcal_100g numeric,
  fat_g_100g numeric,
  saturated_fat_g_100g numeric,
  carbohydrate_g_100g numeric,
  sugars_g_100g numeric,
  fibre_g_100g numeric,
  protein_g_100g numeric,
  salt_g_100g numeric,
  sodium_g_100g numeric,
  energy_kj_serving numeric,
  energy_kcal_serving numeric,
  fat_g_serving numeric,
  saturated_fat_g_serving numeric,
  carbohydrate_g_serving numeric,
  sugars_g_serving numeric,
  fibre_g_serving numeric,
  protein_g_serving numeric,
  salt_g_serving numeric,
  sodium_g_serving numeric,
  serving_size text,
  serving_unit text,
  nutrition_source text,
  nutrition_confidence text,
  source_last_updated timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.nura_product_nutrition TO anon, authenticated;
GRANT ALL ON public.nura_product_nutrition TO service_role;
ALTER TABLE public.nura_product_nutrition ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_product_nutrition_select_public ON public.nura_product_nutrition FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.nura_product_allergens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.nura_products(id) ON DELETE CASCADE,
  allergen text NOT NULL,
  status text NOT NULL CHECK (status IN ('contains', 'may_contain', 'traces', 'unknown')),
  source text,
  confidence text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, allergen, status)
);

CREATE INDEX IF NOT EXISTS idx_nura_product_allergens_product ON public.nura_product_allergens(product_id);
GRANT SELECT ON public.nura_product_allergens TO anon, authenticated;
GRANT ALL ON public.nura_product_allergens TO service_role;
ALTER TABLE public.nura_product_allergens ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_product_allergens_select_public ON public.nura_product_allergens FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.nura_category_mapping (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_category text NOT NULL UNIQUE,
  nura_category text NOT NULL,
  confidence text,
  mapping_method text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.nura_category_mapping TO anon, authenticated;
GRANT ALL ON public.nura_category_mapping TO service_role;
ALTER TABLE public.nura_category_mapping ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_category_mapping_select_public ON public.nura_category_mapping FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.nura_product_corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.nura_products(id) ON DELETE CASCADE,
  barcode text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  field text NOT NULL,
  old_value text,
  suggested_value text,
  user_note text,
  image_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'needs_review')),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_nura_product_corrections_barcode ON public.nura_product_corrections(barcode);
GRANT SELECT, INSERT ON public.nura_product_corrections TO authenticated;
GRANT ALL ON public.nura_product_corrections TO service_role;
ALTER TABLE public.nura_product_corrections ENABLE ROW LEVEL SECURITY;
CREATE POLICY nura_product_corrections_select_own ON public.nura_product_corrections FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY nura_product_corrections_insert_own ON public.nura_product_corrections FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER touch_nura_products BEFORE UPDATE ON public.nura_products FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER touch_nura_product_nutrition BEFORE UPDATE ON public.nura_product_nutrition FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER touch_nura_product_ingredients BEFORE UPDATE ON public.nura_product_ingredients FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER touch_nura_category_mapping BEFORE UPDATE ON public.nura_category_mapping FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();