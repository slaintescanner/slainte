-- =============================================================
-- Roles + private admin helper
-- =============================================================
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM anon, authenticated;

CREATE OR REPLACE FUNCTION private.is_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'admin'
  )
$$;

CREATE POLICY user_roles_select_own ON public.user_roles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR private.is_admin(auth.uid()));

CREATE POLICY user_roles_admin_write ON public.user_roles
  FOR ALL TO authenticated
  USING (private.is_admin(auth.uid()))
  WITH CHECK (private.is_admin(auth.uid()));

CREATE TRIGGER touch_user_roles BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Category taxonomy
-- =============================================================
CREATE TABLE public.recommendation_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  parent_id uuid REFERENCES public.recommendation_categories(id) ON DELETE CASCADE,
  purpose text,
  match_keyword text[] NOT NULL DEFAULT '{}',
  exclude_keyword text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.recommendation_categories TO anon, authenticated;
GRANT ALL ON public.recommendation_categories TO service_role;
ALTER TABLE public.recommendation_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_categories_select_public ON public.recommendation_categories
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_categories_admin_write ON public.recommendation_categories
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_categories_parent_idx ON public.recommendation_categories (parent_id);
CREATE TRIGGER touch_recommendation_categories BEFORE UPDATE ON public.recommendation_categories
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Category specific rules
-- =============================================================
CREATE TABLE public.recommendation_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.recommendation_categories(id) ON DELETE CASCADE,
  metric text NOT NULL,
  operator text NOT NULL CHECK (operator IN ('>', '>=', '<', '<=', '=')),
  threshold numeric NOT NULL,
  severity text NOT NULL CHECK (severity IN ('high', 'medium', 'low')),
  priority integer NOT NULL DEFAULT 1,
  recommendation_direction text NOT NULL CHECK (recommendation_direction IN ('lower', 'higher')),
  explanation text NOT NULL,
  rule_version integer NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, metric, operator, threshold, rule_version)
);
GRANT SELECT ON public.recommendation_rules TO anon, authenticated;
GRANT ALL ON public.recommendation_rules TO service_role;
ALTER TABLE public.recommendation_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_rules_select_public ON public.recommendation_rules
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_rules_admin_write ON public.recommendation_rules
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_rules_category_idx ON public.recommendation_rules (category_id);
CREATE TRIGGER touch_recommendation_rules BEFORE UPDATE ON public.recommendation_rules
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Recommendation product catalogue
-- =============================================================
CREATE TABLE public.recommendation_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barcode text NOT NULL UNIQUE,
  brand text,
  product_name text NOT NULL,
  short_name text,
  image_url text,
  category_id uuid REFERENCES public.recommendation_categories(id) ON DELETE SET NULL,
  subcategory_id uuid REFERENCES public.recommendation_categories(id) ON DELETE SET NULL,
  category_confidence text NOT NULL DEFAULT 'none' CHECK (category_confidence IN ('high','medium','low','none')),
  country text,
  retailer text,
  irish_available boolean NOT NULL DEFAULT false,
  availability_status text NOT NULL DEFAULT 'unknown' CHECK (availability_status IN ('available','limited','discontinued','unknown')),
  price numeric,
  price_eur numeric,
  price_per_100g numeric,
  price_per_serving numeric,
  last_price_checked timestamptz,
  serving_size text,
  slainte_score integer,
  slainte_band text,
  nutrition_profile jsonb NOT NULL DEFAULT '{}'::jsonb,
  ingredient_profile jsonb NOT NULL DEFAULT '{}'::jsonb,
  protein numeric,
  sugar numeric,
  fibre numeric,
  saturated_fat numeric,
  salt numeric,
  calories numeric,
  carbohydrates numeric,
  total_fat numeric,
  ingredient_count integer,
  additive_count integer,
  artificial_sweetener_count integer,
  data_source text NOT NULL,
  data_confidence text NOT NULL DEFAULT 'low_confidence'
    CHECK (data_confidence IN ('verified','high_confidence','medium_confidence','low_confidence')),
  needs_verification boolean NOT NULL DEFAULT true,
  last_verified timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.recommendation_products TO anon, authenticated;
GRANT ALL ON public.recommendation_products TO service_role;
ALTER TABLE public.recommendation_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_products_select_public ON public.recommendation_products
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_products_admin_write ON public.recommendation_products
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_products_barcode_idx ON public.recommendation_products (barcode);
CREATE INDEX recommendation_products_category_idx ON public.recommendation_products (category_id);
CREATE INDEX recommendation_products_subcategory_idx ON public.recommendation_products (subcategory_id);
CREATE INDEX recommendation_products_score_idx ON public.recommendation_products (slainte_score DESC);
CREATE INDEX recommendation_products_irish_idx ON public.recommendation_products (irish_available);
CREATE INDEX recommendation_products_retailer_idx ON public.recommendation_products (retailer);
CREATE INDEX recommendation_products_pool_idx ON public.recommendation_products (subcategory_id, slainte_score DESC);
CREATE TRIGGER touch_recommendation_products BEFORE UPDATE ON public.recommendation_products
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Detailed nutrition
-- =============================================================
CREATE TABLE public.recommendation_product_nutrition (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL UNIQUE REFERENCES public.recommendation_products(id) ON DELETE CASCADE,
  energy_kcal_100g numeric,
  energy_kj_100g numeric,
  protein_g_100g numeric,
  carbohydrate_g_100g numeric,
  sugars_g_100g numeric,
  added_sugars_g_100g numeric,
  fibre_g_100g numeric,
  fat_g_100g numeric,
  saturated_fat_g_100g numeric,
  salt_g_100g numeric,
  sodium_g_100g numeric,
  energy_kcal_serving numeric,
  protein_g_serving numeric,
  sugars_g_serving numeric,
  fibre_g_serving numeric,
  saturated_fat_g_serving numeric,
  salt_g_serving numeric,
  nutrition_source text,
  nutrition_confidence text NOT NULL DEFAULT 'low_confidence'
    CHECK (nutrition_confidence IN ('verified','high_confidence','medium_confidence','low_confidence')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.recommendation_product_nutrition TO anon, authenticated;
GRANT ALL ON public.recommendation_product_nutrition TO service_role;
ALTER TABLE public.recommendation_product_nutrition ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_product_nutrition_select_public ON public.recommendation_product_nutrition
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_product_nutrition_admin_write ON public.recommendation_product_nutrition
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_product_nutrition_product_idx ON public.recommendation_product_nutrition (product_id);
CREATE TRIGGER touch_recommendation_product_nutrition BEFORE UPDATE ON public.recommendation_product_nutrition
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Detailed ingredients
-- =============================================================
CREATE TABLE public.recommendation_product_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.recommendation_products(id) ON DELETE CASCADE,
  position integer NOT NULL,
  raw_text text,
  normalised_name text,
  is_additive boolean NOT NULL DEFAULT false,
  is_artificial_sweetener boolean NOT NULL DEFAULT false,
  is_added_sugar boolean NOT NULL DEFAULT false,
  e_number text,
  attention_score integer,
  source_confidence text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, position)
);
GRANT SELECT ON public.recommendation_product_ingredients TO anon, authenticated;
GRANT ALL ON public.recommendation_product_ingredients TO service_role;
ALTER TABLE public.recommendation_product_ingredients ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_product_ingredients_select_public ON public.recommendation_product_ingredients
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_product_ingredients_admin_write ON public.recommendation_product_ingredients
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_product_ingredients_product_idx ON public.recommendation_product_ingredients (product_id);
CREATE TRIGGER touch_recommendation_product_ingredients BEFORE UPDATE ON public.recommendation_product_ingredients
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Dietary tags
-- =============================================================
CREATE TABLE public.dietary_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  is_restriction boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.dietary_tags TO anon, authenticated;
GRANT ALL ON public.dietary_tags TO service_role;
ALTER TABLE public.dietary_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY dietary_tags_select_public ON public.dietary_tags
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY dietary_tags_admin_write ON public.dietary_tags
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE TRIGGER touch_dietary_tags BEFORE UPDATE ON public.dietary_tags
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE TABLE public.recommendation_product_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.recommendation_products(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.dietary_tags(id) ON DELETE CASCADE,
  source text NOT NULL,
  confidence text NOT NULL DEFAULT 'medium_confidence'
    CHECK (confidence IN ('verified','high_confidence','medium_confidence','low_confidence')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, tag_id)
);
GRANT SELECT ON public.recommendation_product_tags TO anon, authenticated;
GRANT ALL ON public.recommendation_product_tags TO service_role;
ALTER TABLE public.recommendation_product_tags ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_product_tags_select_public ON public.recommendation_product_tags
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_product_tags_admin_write ON public.recommendation_product_tags
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_product_tags_product_idx ON public.recommendation_product_tags (product_id);
CREATE INDEX recommendation_product_tags_tag_idx ON public.recommendation_product_tags (tag_id);
CREATE TRIGGER touch_recommendation_product_tags BEFORE UPDATE ON public.recommendation_product_tags
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Retailers
-- =============================================================
CREATE TABLE public.recommendation_product_retailers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.recommendation_products(id) ON DELETE CASCADE,
  retailer text NOT NULL,
  country text NOT NULL DEFAULT 'IE',
  irish_available boolean NOT NULL DEFAULT true,
  online_available boolean NOT NULL DEFAULT false,
  retailer_url text,
  price_eur numeric,
  last_price_checked timestamptz,
  data_source text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, retailer)
);
GRANT SELECT ON public.recommendation_product_retailers TO anon, authenticated;
GRANT ALL ON public.recommendation_product_retailers TO service_role;
ALTER TABLE public.recommendation_product_retailers ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_product_retailers_select_public ON public.recommendation_product_retailers
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_product_retailers_admin_write ON public.recommendation_product_retailers
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX recommendation_product_retailers_product_idx ON public.recommendation_product_retailers (product_id);
CREATE INDEX recommendation_product_retailers_retailer_idx ON public.recommendation_product_retailers (retailer);
CREATE INDEX recommendation_product_retailers_irish_idx ON public.recommendation_product_retailers (irish_available);
CREATE TRIGGER touch_recommendation_product_retailers BEFORE UPDATE ON public.recommendation_product_retailers
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Stored recommendation pairs
-- =============================================================
CREATE TABLE public.product_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_product_id uuid NOT NULL REFERENCES public.recommendation_products(id) ON DELETE CASCADE,
  recommended_product_id uuid NOT NULL REFERENCES public.recommendation_products(id) ON DELETE CASCADE,
  rank integer,
  category_match_score numeric NOT NULL DEFAULT 0,
  purpose_match_score numeric NOT NULL DEFAULT 0,
  nutrition_improvement_score numeric NOT NULL DEFAULT 0,
  ingredient_improvement_score numeric NOT NULL DEFAULT 0,
  dietary_match_score numeric NOT NULL DEFAULT 0,
  availability_score numeric NOT NULL DEFAULT 0,
  price_similarity_score numeric NOT NULL DEFAULT 0,
  overall_recommendation_score numeric NOT NULL DEFAULT 0,
  score_delta integer,
  slainte_score_delta integer,
  sugar_delta numeric,
  protein_delta numeric,
  fibre_delta numeric,
  salt_delta numeric,
  saturated_fat_delta numeric,
  calorie_delta numeric,
  ingredient_count_delta integer,
  sweetener_delta integer,
  additive_delta integer,
  primary_reason text,
  secondary_reason text,
  tertiary_reason text,
  recommendation_confidence text NOT NULL DEFAULT 'low'
    CHECK (recommendation_confidence IN ('high','medium','low')),
  recommendation_algorithm_version text NOT NULL,
  rule_version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (original_product_id, recommended_product_id, recommendation_algorithm_version),
  CHECK (original_product_id <> recommended_product_id)
);
GRANT SELECT ON public.product_recommendations TO anon, authenticated;
GRANT ALL ON public.product_recommendations TO service_role;
ALTER TABLE public.product_recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY product_recommendations_select_public ON public.product_recommendations
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY product_recommendations_admin_write ON public.product_recommendations
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE INDEX product_recommendations_original_idx ON public.product_recommendations (original_product_id, overall_recommendation_score DESC);
CREATE INDEX product_recommendations_recommended_idx ON public.product_recommendations (recommended_product_id);
CREATE TRIGGER touch_product_recommendations BEFORE UPDATE ON public.product_recommendations
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Reason templates
-- =============================================================
CREATE TABLE public.recommendation_reason_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reason_code text NOT NULL UNIQUE,
  title text NOT NULL,
  template text NOT NULL,
  metric text,
  priority integer NOT NULL DEFAULT 10,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.recommendation_reason_templates TO anon, authenticated;
GRANT ALL ON public.recommendation_reason_templates TO service_role;
ALTER TABLE public.recommendation_reason_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_reason_templates_select_public ON public.recommendation_reason_templates
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_reason_templates_admin_write ON public.recommendation_reason_templates
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE TRIGGER touch_recommendation_reason_templates BEFORE UPDATE ON public.recommendation_reason_templates
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Settings
-- =============================================================
CREATE TABLE public.recommendation_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text NOT NULL UNIQUE,
  setting_value jsonb NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.recommendation_settings TO anon, authenticated;
GRANT ALL ON public.recommendation_settings TO service_role;
ALTER TABLE public.recommendation_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY recommendation_settings_select_public ON public.recommendation_settings
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY recommendation_settings_admin_write ON public.recommendation_settings
  FOR ALL TO authenticated USING (private.is_admin(auth.uid())) WITH CHECK (private.is_admin(auth.uid()));
CREATE TRIGGER touch_recommendation_settings BEFORE UPDATE ON public.recommendation_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =============================================================
-- Seed: top level groups
-- =============================================================
INSERT INTO public.recommendation_categories (slug, name, purpose, sort_order) VALUES
  ('bars', 'Bars', 'A handheld bar eaten as a snack or on the go', 10),
  ('snacks', 'Snacks', 'A savoury snack between meals', 20),
  ('breakfast', 'Breakfast', 'A breakfast food, usually with milk or yoghurt', 30),
  ('spreads', 'Spreads', 'Something spread on bread or added to food', 40),
  ('dairy', 'Dairy', 'Dairy and dairy style products', 50),
  ('bakery', 'Bakery', 'Bread and bread style carriers', 60),
  ('sauces', 'Sauces', 'A sauce, dressing or condiment added to food', 70),
  ('meals', 'Meals', 'A prepared meal', 80),
  ('sweet_foods', 'Sweet foods', 'A sweet treat', 90),
  ('drinks', 'Drinks', 'Something you drink', 100),
  ('protein', 'Protein products', 'A product bought mainly for its protein', 110),
  ('supplements', 'Supplements', 'A supplement taken for a specific nutrient or effect', 120);

-- =============================================================
-- Seed: subcategories
-- =============================================================
INSERT INTO public.recommendation_categories (slug, name, parent_id, purpose, match_keyword, sort_order)
SELECT v.slug, v.name, p.id, v.purpose, v.kw, v.sort_order
FROM (VALUES
  -- Bars
  ('protein_bars','Protein bars','bars','A high protein snack bar', ARRAY['protein bar','proteinbar','protein-riegel'], 1),
  ('granola_bars','Granola bars','bars','An oat based snack bar', ARRAY['granola bar'], 2),
  ('cereal_bars','Cereal bars','bars','A cereal based snack bar', ARRAY['cereal bar','breakfast bar'], 3),
  ('energy_bars','Energy bars','bars','A bar eaten for quick energy', ARRAY['energy bar','flapjack bar'], 4),
  ('meal_replacement_bars','Meal replacement bars','bars','A bar eaten in place of a meal', ARRAY['meal replacement bar'], 5),
  ('fruit_nut_bars','Fruit and nut bars','bars','A bar made mainly of fruit and nuts', ARRAY['fruit and nut bar','date bar','fruit bar'], 6),
  ('chocolate_bars','Chocolate bars','sweet_foods','A chocolate confectionery bar', ARRAY['chocolate bar','candy bar'], 7),
  -- Snacks
  ('crisps','Crisps','snacks','A bag of crisps', ARRAY['crisps','potato chips','chipsticks'], 1),
  ('tortilla_chips','Tortilla chips','snacks','A corn chip snack', ARRAY['tortilla chips','nachos chips','doritos'], 2),
  ('popcorn','Popcorn','snacks','Popped corn snack', ARRAY['popcorn'], 3),
  ('crackers','Crackers','snacks','A savoury cracker', ARRAY['cracker','crackers','cream cracker'], 4),
  ('rice_cakes','Rice cakes','snacks','A light rice based snack', ARRAY['rice cake','rice cakes'], 5),
  ('nuts','Nuts','snacks','Plain or roasted nuts', ARRAY['almonds','cashews','peanuts','mixed nuts','walnuts','pistachios'], 6),
  ('trail_mix','Trail mix','snacks','A nut and fruit mix', ARRAY['trail mix','fruit and nut mix'], 7),
  ('corn_snacks','Corn snacks','snacks','An extruded corn snack', ARRAY['corn snack','hula hoops','cheese puffs'], 8),
  ('pretzels','Pretzels','snacks','A pretzel snack', ARRAY['pretzel','pretzels'], 9),
  ('seaweed_snacks','Seaweed snacks','snacks','A seaweed based snack', ARRAY['seaweed snack','nori snack'], 10),
  ('meat_snacks','Meat snacks','snacks','A dried meat snack', ARRAY['beef jerky','biltong','meat stick'], 11),
  -- Breakfast
  ('breakfast_cereals','Breakfast cereals','breakfast','A bowl of cereal with milk', ARRAY['breakfast cereal','corn flakes','bran flakes','rice snaps','wheat biscuit'], 1),
  ('granola','Granola','breakfast','A baked oat cluster cereal', ARRAY['granola'], 2),
  ('muesli','Muesli','breakfast','An unbaked oat and fruit cereal', ARRAY['muesli'], 3),
  ('porridge','Porridge','breakfast','Hot oats', ARRAY['porridge','oatmeal','rolled oats','porridge oats'], 4),
  ('overnight_oats','Overnight oats','breakfast','Chilled soaked oats', ARRAY['overnight oats'], 5),
  ('kids_cereal','Children''s cereal','breakfast','A sweetened cereal aimed at children', ARRAY['frosted flakes','choco cereal','honey loops'], 6),
  ('protein_cereals','Protein cereals','protein','A cereal sold on its protein content', ARRAY['protein cereal','protein granola'], 7),
  ('breakfast_biscuits','Breakfast biscuits','breakfast','A biscuit eaten at breakfast', ARRAY['breakfast biscuit','belvita'], 8),
  ('breakfast_drinks','Breakfast drinks','breakfast','A drinkable breakfast', ARRAY['breakfast drink','breakfast shake'], 9),
  -- Spreads
  ('peanut_butter','Peanut butter','spreads','A peanut spread', ARRAY['peanut butter'], 1),
  ('almond_butter','Almond butter','spreads','An almond spread', ARRAY['almond butter'], 2),
  ('nut_butter','Other nut butters','spreads','A nut spread', ARRAY['nut butter','cashew butter','hazelnut butter'], 3),
  ('chocolate_spreads','Chocolate spreads','spreads','A sweet chocolate spread', ARRAY['chocolate spread','hazelnut spread','nutella'], 4),
  ('jam','Jam','spreads','A fruit preserve', ARRAY['jam','marmalade','fruit preserve'], 5),
  ('honey','Honey','spreads','Honey', ARRAY['honey'], 6),
  ('butter','Butter','dairy','Dairy butter', ARRAY['butter','irish butter'], 7),
  ('spreadable_fats','Spreads and margarine','spreads','A spreadable fat', ARRAY['margarine','spreadable','olive spread'], 8),
  ('savoury_spreads','Savoury spreads','spreads','A savoury spread or pate', ARRAY['hummus','pate','yeast extract','marmite'], 9),
  -- Dairy
  ('greek_yoghurt','Greek yoghurt','dairy','Thick strained yoghurt', ARRAY['greek yogurt','greek yoghurt','greek style yogurt'], 1),
  ('natural_yoghurt','Natural yoghurt','dairy','Plain yoghurt', ARRAY['natural yogurt','plain yogurt','natural yoghurt'], 2),
  ('flavoured_yoghurt','Flavoured yoghurt','dairy','A sweetened flavoured yoghurt', ARRAY['strawberry yogurt','vanilla yogurt','fruit yogurt','flavoured yoghurt'], 3),
  ('high_protein_yoghurt','High protein yoghurt','protein','A yoghurt sold on its protein content', ARRAY['high protein yogurt','protein yogurt'], 4),
  ('skyr','Skyr','dairy','Icelandic style strained yoghurt', ARRAY['skyr'], 5),
  ('cottage_cheese','Cottage cheese','dairy','Cottage cheese', ARRAY['cottage cheese'], 6),
  ('cheese','Cheese','dairy','Cheese', ARRAY['cheddar','cheese','mozzarella','gouda','brie'], 7),
  ('milk','Milk','dairy','Cow''s milk', ARRAY['whole milk','low fat milk','semi skimmed milk','milk'], 8),
  ('plant_milk','Plant milk','dairy','A dairy free milk alternative', ARRAY['oat drink','almond drink','soya drink','oat milk','almond milk','soy milk'], 9),
  ('cream','Cream','dairy','Cream', ARRAY['cream','creme fraiche'], 10),
  ('kefir','Kefir','dairy','A fermented milk drink', ARRAY['kefir'], 11),
  -- Bakery
  ('bread','Bread','bakery','A loaf of bread', ARRAY['bread','loaf','sliced pan'], 1),
  ('wholegrain_bread','Wholegrain bread','bakery','A wholegrain loaf', ARRAY['wholegrain bread','wholemeal bread','wholemeal loaf'], 2),
  ('sourdough','Sourdough','bakery','A sourdough loaf', ARRAY['sourdough'], 3),
  ('wraps','Wraps','bakery','A flatbread wrap', ARRAY['wrap','tortilla wrap','flatbread'], 4),
  ('pitta','Pitta','bakery','Pitta bread', ARRAY['pitta','pita'], 5),
  ('bagels','Bagels','bakery','A bagel', ARRAY['bagel','bagels'], 6),
  ('crumpets','Crumpets','bakery','A crumpet', ARRAY['crumpet','crumpets'], 7),
  ('soda_bread','Soda bread','bakery','Irish soda bread', ARRAY['soda bread','brown soda'], 8),
  ('rolls','Bread rolls','bakery','A bread roll or bap', ARRAY['bread roll','bap','baguette','ciabatta'], 9),
  -- Sauces
  ('tomato_sauce','Tomato sauce','sauces','A tomato based cooking sauce', ARRAY['tomato sauce','passata sauce'], 1),
  ('pasta_sauce','Pasta sauce','sauces','A sauce for pasta', ARRAY['pasta sauce','bolognese sauce','arrabbiata'], 2),
  ('ketchup','Ketchup','sauces','Tomato ketchup', ARRAY['ketchup'], 3),
  ('mayonnaise','Mayonnaise','sauces','Mayonnaise', ARRAY['mayonnaise','mayo'], 4),
  ('mustard','Mustard','sauces','Mustard', ARRAY['mustard'], 5),
  ('bbq_sauce','Barbecue sauce','sauces','Barbecue sauce', ARRAY['bbq sauce','barbecue sauce'], 6),
  ('salad_dressing','Salad dressing','sauces','A dressing for salad', ARRAY['salad dressing','vinaigrette','caesar dressing','ranch'], 7),
  ('hot_sauce','Hot sauce','sauces','A chilli sauce', ARRAY['hot sauce','sriracha','chilli sauce'], 8),
  ('curry_sauce','Curry sauce','sauces','A curry cooking sauce', ARRAY['curry sauce','tikka masala sauce','korma sauce'], 9),
  ('stir_fry_sauce','Stir fry sauce','sauces','A stir fry sauce', ARRAY['stir fry sauce','soy sauce','teriyaki'], 10),
  ('gravy','Gravy','sauces','Gravy', ARRAY['gravy'], 11),
  -- Meals
  ('ready_meals','Ready meals','meals','A chilled ready meal', ARRAY['ready meal','microwave meal'], 1),
  ('frozen_meals','Frozen meals','meals','A frozen ready meal', ARRAY['frozen meal'], 2),
  ('pizza','Pizza','meals','A pizza', ARRAY['pizza'], 3),
  ('frozen_pizza','Frozen pizza','meals','A frozen pizza', ARRAY['frozen pizza'], 4),
  ('pasta_meals','Pasta meals','meals','A pasta based meal', ARRAY['pasta meal','lasagne','macaroni cheese'], 5),
  ('soups','Soups','meals','Soup', ARRAY['soup'], 6),
  ('sandwiches','Sandwiches','meals','A made up sandwich', ARRAY['sandwich','triple pack sandwich'], 7),
  ('salad_bowls','Salad bowls','meals','A prepared salad bowl', ARRAY['salad bowl','pasta salad'], 8),
  ('noodle_pots','Noodle pots','meals','An instant noodle pot', ARRAY['noodle pot','instant noodles','pot noodle'], 9),
  -- Sweet foods
  ('chocolate','Chocolate','sweet_foods','Chocolate', ARRAY['chocolate','dark chocolate','milk chocolate'], 1),
  ('biscuits','Biscuits','sweet_foods','A sweet biscuit', ARRAY['biscuit','biscuits','digestive'], 2),
  ('cookies','Cookies','sweet_foods','A cookie', ARRAY['cookie','cookies'], 3),
  ('ice_cream','Ice cream','sweet_foods','Ice cream', ARRAY['ice cream','gelato'], 4),
  ('desserts','Desserts','sweet_foods','A chilled dessert', ARRAY['dessert','mousse','trifle','cheesecake'], 5),
  ('cereal_treats','Cereal treats','sweet_foods','A sweet cereal treat', ARRAY['cereal treat','rice krispie square'], 6),
  ('sweets','Sweets','sweet_foods','Sugar confectionery', ARRAY['sweets','candy','jellies','gummies','haribo'], 7),
  ('cakes','Cakes','sweet_foods','Cake', ARRAY['cake','muffin','brownie','donut','doughnut'], 8),
  ('pastries','Pastries','sweet_foods','A sweet pastry', ARRAY['croissant','pastry','danish','pain au chocolat'], 9),
  -- Drinks
  ('soft_drinks','Soft drinks','drinks','A sugary fizzy drink', ARRAY['soft drink','cola','lemonade','orange soda','fizzy drink'], 1),
  ('zero_sugar_soft_drinks','Zero sugar soft drinks','drinks','A sugar free fizzy drink', ARRAY['zero sugar','sugar free cola','diet cola','coke zero','pepsi max'], 2),
  ('energy_drinks','Energy drinks','drinks','A caffeinated energy drink', ARRAY['energy drink','monster energy','red bull'], 3),
  ('sports_drinks','Sports drinks','drinks','A drink for exercise', ARRAY['sports drink','isotonic','lucozade sport'], 4),
  ('electrolyte_drinks','Electrolyte drinks','drinks','A drink for rehydration', ARRAY['electrolyte drink','hydration tablet','rehydration'], 5),
  ('juice','Juice','drinks','Fruit juice', ARRAY['orange juice','apple juice','fruit juice','juice'], 6),
  ('smoothies','Smoothies','drinks','A fruit smoothie', ARRAY['smoothie'], 7),
  ('flavoured_water','Flavoured water','drinks','Flavoured water', ARRAY['flavoured water','vitamin water','water drink'], 8),
  ('iced_tea','Iced tea','drinks','A cold tea drink', ARRAY['iced tea','ice tea'], 9),
  ('coffee_drinks','Coffee drinks','drinks','A ready to drink coffee', ARRAY['iced coffee','latte drink','coffee drink'], 10),
  ('kombucha','Kombucha','drinks','A fermented soft drink', ARRAY['kombucha'], 11),
  ('cordial','Cordial and squash','drinks','A diluted fruit drink', ARRAY['cordial','squash','dilutable'], 12),
  -- Protein
  ('protein_shakes','Protein shakes','protein','A ready to drink protein shake', ARRAY['protein shake','protein drink','ready to drink protein'], 1),
  ('protein_puddings','Protein puddings','protein','A protein pudding', ARRAY['protein pudding'], 2),
  ('protein_desserts','Protein desserts','protein','A protein dessert', ARRAY['protein dessert','protein mousse'], 3),
  ('protein_cookies','Protein cookies','protein','A protein cookie', ARRAY['protein cookie'], 4),
  ('protein_powders','Protein powders','protein','A protein powder mixed into a drink', ARRAY['protein powder','whey protein','casein','isolate protein','vegan protein powder'], 5),
  ('protein_water','Protein water','protein','A clear protein drink', ARRAY['protein water','clear whey'], 6),
  ('protein_crisps','Protein crisps','protein','A high protein savoury snack', ARRAY['protein crisps','protein chips'], 7),
  -- Supplements
  ('multivitamins','Multivitamins','supplements','A daily multivitamin', ARRAY['multivitamin','multi vitamin','a to z vitamin'], 1),
  ('vitamin_d','Vitamin D','supplements','A vitamin D supplement', ARRAY['vitamin d','vitamin d3','cholecalciferol'], 2),
  ('vitamin_c','Vitamin C','supplements','A vitamin C supplement', ARRAY['vitamin c','ascorbic acid supplement'], 3),
  ('magnesium','Magnesium','supplements','A magnesium supplement', ARRAY['magnesium'], 4),
  ('zinc','Zinc','supplements','A zinc supplement', ARRAY['zinc'], 5),
  ('iron','Iron','supplements','An iron supplement', ARRAY['iron supplement','ferrous','spatone'], 6),
  ('calcium','Calcium','supplements','A calcium supplement', ARRAY['calcium supplement'], 7),
  ('b_vitamins','B vitamins','supplements','A B vitamin supplement', ARRAY['vitamin b','b complex','b12','folic acid'], 8),
  ('omega_3','Omega 3','supplements','An omega 3 supplement', ARRAY['omega 3','fish oil','cod liver oil','krill oil'], 9),
  ('creatine','Creatine','supplements','A creatine supplement', ARRAY['creatine','creatine monohydrate'], 10),
  ('electrolyte_supplements','Electrolyte supplements','supplements','An electrolyte powder or tablet', ARRAY['electrolyte powder','electrolyte tablet'], 11),
  ('collagen','Collagen','supplements','A collagen supplement', ARRAY['collagen'], 12),
  ('protein_supplements','Protein supplements','supplements','A protein supplement', ARRAY['protein supplement','amino acid','bcaa','eaa'], 13),
  ('pre_workout','Pre workout','supplements','A pre workout supplement', ARRAY['pre workout','pre-workout'], 14),
  ('recovery_supplements','Recovery supplements','supplements','A recovery supplement', ARRAY['recovery supplement','post workout'], 15),
  ('meal_replacements','Meal replacements','supplements','A meal replacement shake', ARRAY['meal replacement shake','huel','complete nutrition shake'], 16),
  ('probiotics','Probiotics','supplements','A probiotic supplement', ARRAY['probiotic','live cultures supplement'], 17),
  ('greens_powders','Greens powders','supplements','A greens powder', ARRAY['greens powder','super greens'], 18),
  ('herbal_supplements','Herbal supplements','supplements','A herbal supplement', ARRAY['ashwagandha','turmeric supplement','echinacea','valerian'], 19),
  ('sleep_supplements','Sleep supplements','supplements','A supplement taken for sleep', ARRAY['sleep supplement','melatonin'], 20),
  ('joint_supplements','Joint supplements','supplements','A joint supplement', ARRAY['glucosamine','joint supplement','msm'], 21),
  ('kids_supplements','Children''s supplements','supplements','A supplement for children', ARRAY['kids multivitamin','children''s vitamin'], 22)
) AS v(slug, name, parent_slug, purpose, kw, sort_order)
JOIN public.recommendation_categories p ON p.slug = v.parent_slug;

-- =============================================================
-- Seed: dietary tags
-- =============================================================
INSERT INTO public.dietary_tags (slug, name, is_restriction) VALUES
  ('vegan','Vegan',true),
  ('vegetarian','Vegetarian',true),
  ('gluten_free','Gluten free',true),
  ('dairy_free','Dairy free',true),
  ('lactose_free','Lactose free',true),
  ('nut_free','Nut free',true),
  ('peanut_free','Peanut free',true),
  ('halal','Halal',true),
  ('kosher','Kosher',true),
  ('high_protein','High protein',false),
  ('low_sugar','Low sugar',false),
  ('low_salt','Low salt',false),
  ('no_artificial_sweeteners','No artificial sweeteners',false);

-- =============================================================
-- Seed: category specific rules
-- =============================================================
INSERT INTO public.recommendation_rules (category_id, metric, operator, threshold, severity, priority, recommendation_direction, explanation)
SELECT c.id, v.metric, v.operator, v.threshold, v.severity, v.priority, v.direction, v.explanation
FROM (VALUES
  ('protein_bars','sugar','>',10,'high',1,'lower','High in sugar for a protein bar'),
  ('protein_bars','protein','<',15,'high',1,'higher','Low in protein for a protein bar'),
  ('protein_bars','fibre','<',5,'medium',2,'higher','Low in fibre for a protein bar'),
  ('protein_bars','saturated_fat','>',8,'medium',2,'lower','High in saturated fat for a protein bar'),
  ('granola_bars','sugar','>',18,'high',1,'lower','High in sugar for a cereal style bar'),
  ('granola_bars','fibre','<',4,'medium',2,'higher','Low in fibre for a cereal style bar'),
  ('cereal_bars','sugar','>',18,'high',1,'lower','High in sugar for a cereal bar'),
  ('breakfast_cereals','sugar','>',15,'high',1,'lower','High in sugar for a breakfast cereal'),
  ('breakfast_cereals','fibre','<',6,'high',1,'higher','Low in fibre for a breakfast cereal'),
  ('breakfast_cereals','salt','>',1.0,'medium',2,'lower','High in salt for a breakfast cereal'),
  ('granola','sugar','>',15,'high',1,'lower','High in sugar for a granola'),
  ('muesli','sugar','>',12,'high',1,'lower','High in sugar for a muesli'),
  ('porridge','sugar','>',8,'high',1,'lower','High in sugar for a porridge'),
  ('kids_cereal','sugar','>',12,'high',1,'lower','High in sugar for a cereal aimed at children'),
  ('greek_yoghurt','sugar','>',6,'high',1,'lower','High in sugar for a Greek yoghurt'),
  ('greek_yoghurt','protein','<',7,'medium',2,'higher','Low in protein for a Greek yoghurt'),
  ('flavoured_yoghurt','sugar','>',10,'high',1,'lower','High in sugar for a yoghurt'),
  ('flavoured_yoghurt','protein','<',4,'medium',2,'higher','Low in protein for a yoghurt'),
  ('high_protein_yoghurt','protein','<',8,'high',1,'higher','Low in protein for a high protein yoghurt'),
  ('high_protein_yoghurt','sugar','>',6,'medium',2,'lower','High in sugar for a high protein yoghurt'),
  ('skyr','sugar','>',6,'medium',2,'lower','High in sugar for a skyr'),
  ('crisps','salt','>',1.5,'high',1,'lower','High in salt for a crisp snack'),
  ('crisps','saturated_fat','>',5,'medium',2,'lower','High in saturated fat for a crisp snack'),
  ('tortilla_chips','salt','>',1.5,'high',1,'lower','High in salt for a corn snack'),
  ('popcorn','salt','>',1.5,'medium',2,'lower','High in salt for a popcorn'),
  ('crackers','salt','>',1.5,'high',1,'lower','High in salt for a cracker'),
  ('nuts','salt','>',0.5,'medium',2,'lower','Salted rather than plain'),
  ('soft_drinks','sugar','>',5,'high',1,'lower','High in sugar for a drink'),
  ('zero_sugar_soft_drinks','artificial_sweetener_count','>',1,'medium',2,'lower','Uses more than one artificial sweetener'),
  ('energy_drinks','sugar','>',5,'high',1,'lower','High in sugar for an energy drink'),
  ('sports_drinks','sugar','>',6,'high',1,'lower','High in sugar for a sports drink'),
  ('juice','sugar','>',10,'medium',2,'lower','High in sugar for a juice'),
  ('smoothies','sugar','>',10,'medium',2,'lower','High in sugar for a smoothie'),
  ('cordial','sugar','>',5,'medium',2,'lower','High in sugar for a diluted drink'),
  ('protein_shakes','protein','<',6,'high',1,'higher','Low in protein for a protein drink'),
  ('protein_shakes','sugar','>',4,'medium',2,'lower','High in sugar for a protein drink'),
  ('protein_powders','protein','<',70,'high',1,'higher','Low in protein for a protein powder'),
  ('protein_powders','sugar','>',8,'medium',2,'lower','High in sugar for a protein powder'),
  ('protein_powders','artificial_sweetener_count','>',1,'medium',3,'lower','Uses more than one artificial sweetener'),
  ('peanut_butter','sugar','>',5,'high',1,'lower','Contains added sugar for a nut butter'),
  ('peanut_butter','salt','>',0.6,'medium',2,'lower','High in salt for a nut butter'),
  ('almond_butter','sugar','>',5,'high',1,'lower','Contains added sugar for a nut butter'),
  ('chocolate_spreads','sugar','>',30,'high',1,'lower','High in sugar for a spread'),
  ('bread','fibre','<',5,'medium',2,'higher','Low in fibre for a bread'),
  ('bread','salt','>',1.1,'high',1,'lower','High in salt for a bread'),
  ('wholegrain_bread','fibre','<',6,'medium',2,'higher','Low in fibre for a wholegrain bread'),
  ('wraps','salt','>',1.2,'medium',2,'lower','High in salt for a wrap'),
  ('ketchup','sugar','>',20,'high',1,'lower','High in sugar for a ketchup'),
  ('ketchup','salt','>',2.0,'medium',2,'lower','High in salt for a ketchup'),
  ('mayonnaise','saturated_fat','>',6,'high',1,'lower','High in saturated fat for a mayonnaise'),
  ('mayonnaise','salt','>',1.5,'medium',2,'lower','High in salt for a mayonnaise'),
  ('bbq_sauce','sugar','>',25,'high',1,'lower','High in sugar for a barbecue sauce'),
  ('salad_dressing','saturated_fat','>',5,'high',1,'lower','High in saturated fat for a dressing'),
  ('salad_dressing','salt','>',2.0,'medium',2,'lower','High in salt for a dressing'),
  ('pasta_sauce','sugar','>',6,'medium',2,'lower','High in sugar for a pasta sauce'),
  ('pasta_sauce','salt','>',1.0,'medium',2,'lower','High in salt for a pasta sauce'),
  ('ready_meals','salt','>',1.0,'high',1,'lower','High in salt for a ready meal'),
  ('ready_meals','saturated_fat','>',5,'medium',2,'lower','High in saturated fat for a ready meal'),
  ('frozen_pizza','salt','>',1.2,'high',1,'lower','High in salt for a pizza'),
  ('soups','salt','>',0.8,'high',1,'lower','High in salt for a soup'),
  ('noodle_pots','salt','>',1.2,'high',1,'lower','High in salt for a noodle pot'),
  ('chocolate','sugar','>',50,'high',1,'lower','High in sugar for a chocolate'),
  ('biscuits','sugar','>',25,'high',1,'lower','High in sugar for a biscuit'),
  ('biscuits','saturated_fat','>',10,'medium',2,'lower','High in saturated fat for a biscuit'),
  ('cookies','sugar','>',30,'high',1,'lower','High in sugar for a cookie'),
  ('ice_cream','sugar','>',22,'high',1,'lower','High in sugar for an ice cream'),
  ('sweets','sugar','>',50,'high',1,'lower','High in sugar for a sweet'),
  ('cakes','sugar','>',30,'high',1,'lower','High in sugar for a cake'),
  ('breakfast_biscuits','sugar','>',20,'high',1,'lower','High in sugar for a breakfast biscuit'),
  ('cheese','salt','>',2.0,'medium',2,'lower','High in salt for a cheese'),
  ('cheese','saturated_fat','>',20,'medium',2,'lower','High in saturated fat for a cheese'),
  ('multivitamins','ingredient_count','>',40,'low',3,'lower','A long formulation for a multivitamin'),
  ('creatine','ingredient_count','>',3,'medium',2,'lower','More than plain creatine in the formulation'),
  ('creatine','artificial_sweetener_count','>',0,'medium',2,'lower','Contains artificial sweeteners'),
  ('electrolyte_supplements','sugar','>',5,'medium',2,'lower','High in sugar for an electrolyte product'),
  ('meal_replacements','sugar','>',10,'medium',2,'lower','High in sugar for a meal replacement'),
  ('collagen','ingredient_count','>',5,'low',3,'lower','A long formulation for a collagen product')
) AS v(cat, metric, operator, threshold, severity, priority, direction, explanation)
JOIN public.recommendation_categories c ON c.slug = v.cat;

-- =============================================================
-- Seed: reason templates
-- =============================================================
INSERT INTO public.recommendation_reason_templates (reason_code, title, template, metric, priority) VALUES
  ('lower_sugar','Lower sugar','{x}g less sugar per 100g','sugar',1),
  ('higher_protein','Higher protein','{x}g more protein per 100g','protein',2),
  ('higher_fibre','More fibre','{x}g more fibre per 100g','fibre',3),
  ('lower_saturated_fat','Less saturated fat','{x}g less saturated fat per 100g','saturated_fat',4),
  ('lower_salt','Lower salt','{x}g less salt per 100g','salt',5),
  ('fewer_calories','Fewer calories','{x} fewer calories per 100g','calories',6),
  ('no_sweeteners','No artificial sweeteners','No artificial sweeteners detected','artificial_sweetener_count',2),
  ('fewer_sweeteners','Fewer sweeteners','{x} fewer artificial sweeteners','artificial_sweetener_count',4),
  ('fewer_additives','Fewer additives','{x} fewer additives','additive_count',5),
  ('simpler_ingredients','Simpler ingredients','{x} fewer ingredients','ingredient_count',7),
  ('higher_score','Better Sláinte Score','Scores {x} points higher','slainte_score',8),
  ('irish_available','Available in Ireland','Sold in Irish shops','irish_available',9),
  ('similar_price','Similar price','Similar price per 100g','price_per_100g',10);

-- =============================================================
-- Seed: settings
-- =============================================================
INSERT INTO public.recommendation_settings (setting_key, setting_value, description) VALUES
  ('ranking_weights', '{"purpose_match":0.30,"weakness_improvement":0.25,"score_improvement":0.20,"ingredient_improvement":0.10,"dietary_match":0.05,"availability":0.05,"price_similarity":0.05}', 'Weights used to rank candidate recommendations'),
  ('algorithm_version', '"v1"', 'Current recommendation algorithm version'),
  ('rule_version', '1', 'Current rule set version'),
  ('minimum_score_improvement', '6', 'A candidate must beat the scanned product by at least this many points'),
  ('maximum_results', '3', 'Number of recommendations returned'),
  ('allowed_data_confidence', '["verified","high_confidence","medium_confidence"]', 'Data confidence levels allowed to appear as recommendations'),
  ('same_brand_allowed', 'true', 'A same brand product may be recommended, but brand never affects ranking'),
  ('sweetener_penalty', '{"first":7,"additional":5,"max":17}', 'Mirrors the Sláinte Score sweetener penalty for comparison purposes');