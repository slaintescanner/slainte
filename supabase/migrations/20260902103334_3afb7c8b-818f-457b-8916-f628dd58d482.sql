CREATE TABLE public.nura_irish_products (
  barcode text NOT NULL PRIMARY KEY,
  product_name text NOT NULL,
  brand text,
  retailer text,
  category text,
  quantity text,
  ingredients_text text,
  energy_kcal_100g numeric,
  fat_g_100g numeric,
  saturated_fat_g_100g numeric,
  carbohydrate_g_100g numeric,
  sugars_g_100g numeric,
  fibre_g_100g numeric,
  protein_g_100g numeric,
  salt_g_100g numeric,
  source_note text NOT NULL DEFAULT 'Nura Irish catalogue, read from the retail pack',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.nura_irish_products TO anon;
GRANT SELECT ON public.nura_irish_products TO authenticated;
GRANT ALL ON public.nura_irish_products TO service_role;

ALTER TABLE public.nura_irish_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "nura_irish_products_select_public" ON public.nura_irish_products
  FOR SELECT TO anon, authenticated USING (true);

CREATE TRIGGER touch_nura_irish_products
  BEFORE UPDATE ON public.nura_irish_products
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.nura_irish_products
  (barcode, product_name, brand, retailer, category, quantity, ingredients_text,
   energy_kcal_100g, fat_g_100g, saturated_fat_g_100g, carbohydrate_g_100g,
   sugars_g_100g, fibre_g_100g, protein_g_100g, salt_g_100g)
VALUES
  ('4088600082011', 'Irish Fresh Whole Milk', 'Clonbawn', 'Aldi Ireland', 'dairy', '3 L',
   'Irish whole milk', 64, 3.6, 2.3, 4.6, 4.6, 0, 3.4, 0.11),
  ('5099873001700', 'Irish Creamery Butter', 'Kerrygold', NULL, 'dairy', '227 g',
   'Cream (milk), salt', 737, 81, 53, 0.6, 0.6, 0, 0.6, 1.3),
  ('5011026000108', 'Irish Wholemeal Bread', 'Brennans', NULL, 'bakery', '800 g',
   'Wholemeal wheat flour, water, yeast, salt, wheat protein, vegetable oil (rapeseed)',
   225, 2.5, 0.5, 37, 3.2, 6.5, 9.5, 1),
  ('5099357000079', 'Organic Natural Yogurt', 'Glenisk', NULL, 'dairy', '500 g',
   'Organic milk, live yogurt cultures', 62, 3.4, 2.2, 4.5, 4.5, 0, 3.6, 0.13),
  ('5099880000104', 'Progress Oatlets Irish Porridge Oats', 'Flahavan''s', NULL, 'cereals', '1 kg',
   'Irish wholegrain rolled oats', 372, 7.7, 1.3, 58, 1.1, 9.5, 12, 0.01),
  ('5099340000123', 'Irish Fresh Whole Milk', 'Avonmore', NULL, 'dairy', '2 L',
   'Irish whole milk', 65, 3.6, 2.3, 4.7, 4.7, 0, 3.4, 0.11)
ON CONFLICT (barcode) DO NOTHING;