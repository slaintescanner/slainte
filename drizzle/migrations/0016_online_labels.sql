CREATE TABLE public.online_labels (
  name_key text PRIMARY KEY,
  name text NOT NULL,
  brand text,
  found boolean NOT NULL DEFAULT false,
  ingredients_text text,
  nutriments jsonb NOT NULL DEFAULT '{}'::jsonb,
  checked_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.online_labels TO service_role;
ALTER TABLE public.online_labels ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.online_labels IS 'Labels found on the live web for a product name, kept so each product is searched for once. Server only: no policies on purpose.';