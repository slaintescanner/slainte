CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
CREATE INDEX IF NOT EXISTS products_name_trgm_idx ON public.products USING gin (name extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS products_brand_trgm_idx ON public.products USING gin (brand extensions.gin_trgm_ops);