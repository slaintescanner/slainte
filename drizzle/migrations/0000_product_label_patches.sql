CREATE TABLE public.product_label_patches (barcode text PRIMARY KEY, nutriments_patch jsonb NOT NULL DEFAULT '{}'::jsonb, ingredients_text text, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.product_label_patches TO service_role;
ALTER TABLE public.product_label_patches ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.product_label_patches IS 'Staging for verified label values filled from Open Food Facts; applied to products by barcode.';