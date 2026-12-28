CREATE TABLE public.shop_page_labels (
  shop text NOT NULL,
  page_key text NOT NULL,
  url text NOT NULL,
  name text NOT NULL,
  brand text,
  ingredients_text text,
  nutriments jsonb NOT NULL DEFAULT '{}'::jsonb,
  submitted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (shop, page_key)
);
CREATE INDEX shop_page_labels_submitted_by_idx ON public.shop_page_labels (submitted_by);
GRANT ALL ON public.shop_page_labels TO service_role;
ALTER TABLE public.shop_page_labels ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER shop_page_labels_touch BEFORE UPDATE ON public.shop_page_labels
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();