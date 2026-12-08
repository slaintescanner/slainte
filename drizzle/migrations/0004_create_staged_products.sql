CREATE TABLE public.staged_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand text NOT NULL,
  product_name text NOT NULL,
  category text,
  ingredients_text text NOT NULL,
  nutriments jsonb NOT NULL DEFAULT '{}'::jsonb,
  image_url text,
  source_url text,
  linked_barcode text,
  linked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.staged_products TO service_role;
ALTER TABLE public.staged_products ENABLE ROW LEVEL SECURITY;

INSERT INTO public.staged_products (brand, product_name, category, ingredients_text, nutriments, image_url, source_url) VALUES
('OAC', 'Maple & Toasted Pecan Protein Ball', 'Protein balls',
 'Peanut butter, almond butter, honey, chicory root fibre, gluten-free oats, pecan pieces (7%), maple syrup (7%), whey protein concentrate (milk), milk protein concentrate, date paste, ground cinnamon, natural flavouring, cashews, Himalayan pink salt',
 '{"energy-kj_100g":1996,"energy-kcal_100g":478,"fat_100g":28.7,"saturated-fat_100g":3.6,"carbohydrates_100g":28.4,"sugars_100g":20.7,"fiber_100g":10.3,"proteins_100g":21.7,"salt_100g":0.16}',
 'https://cdn.shopify.com/s/files/1/0932/7054/0613/files/Maple_Pecan_-_maple_ribbon_1.png?v=1795184953', 'https://oacsnacks.com/products/maple-toasted-pecan'),
('OAC', 'Cashew Cranberry Protein Ball', 'Protein balls',
 'Cashew butter (34%), honey, gluten-free oats, dried cranberries (7%) [cranberries, apple juice concentrate, sunflower oil], whey protein concentrate (milk), milk protein concentrate, date paste, chicory root fibre, Himalayan pink salt, natural flavouring, peanut butter',
 '{"energy-kj_100g":1740.6,"energy-kcal_100g":415,"fat_100g":18.8,"saturated-fat_100g":3.7,"carbohydrates_100g":38.6,"sugars_100g":23.3,"fiber_100g":6.2,"proteins_100g":20.0,"salt_100g":0.97}',
 'https://cdn.shopify.com/s/files/1/0932/7054/0613/files/Cashew_Cranberry_-_cranberry_rain_1.png?v=1795184952', 'https://oacsnacks.com/products/cashew-cranberry-protein-balls'),
('OAC', 'Dark Cocoa Nib Protein Ball', 'Protein balls',
 'Peanut butter, honey, gluten-free oats, date paste, whey protein concentrate (milk), milk protein concentrate, cocoa powder (5%), cocoa nibs (3%), dark chocolate chips with date powder (3%) [cocoa mass, date powder, cocoa butter], chicory root fibre, Himalayan pink salt, natural flavouring, cashews',
 '{"energy-kj_100g":1885,"energy-kcal_100g":451,"fat_100g":22.3,"saturated-fat_100g":5.7,"carbohydrates_100g":35.9,"sugars_100g":23.7,"fiber_100g":7.7,"proteins_100g":22.7,"salt_100g":0.60}',
 'https://cdn.shopify.com/s/files/1/0932/7054/0613/files/Dark_Cocoa_Nibs_-_chocolate_stack_1.png?v=1795184952', 'https://oacsnacks.com/products/dark-cocoa-nib'),
('OAC', 'Crunchy Peanut Protein Ball', 'Protein balls',
 'Peanuts (39%), honey, gluten-free oats, date paste, whey protein concentrate (milk), milk protein concentrate, chicory root fibre, cashews, natural flavouring, Himalayan pink salt',
 '{"energy-kj_100g":1876,"energy-kcal_100g":449,"fat_100g":22.7,"saturated-fat_100g":4.2,"carbohydrates_100g":33.3,"sugars_100g":22.6,"fiber_100g":7.8,"proteins_100g":24.0,"salt_100g":0.44}',
 'https://cdn.shopify.com/s/files/1/0932/7054/0613/files/Crunchy_Peanut_Butter_-_peanut_ribbon_1_1ac6c3dd-1409-4a8d-a2ee-bdef15e07dad.png?v=1795185303', 'https://oacsnacks.com/products/crunchy-peanut-protein-balls');