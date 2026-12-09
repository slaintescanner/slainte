ALTER TABLE public.staged_products
  ADD COLUMN submitted_by uuid DEFAULT auth.uid(),
  ADD COLUMN submission_source text NOT NULL DEFAULT 'owner',
  ADD COLUMN reviewed boolean NOT NULL DEFAULT false;
UPDATE public.staged_products SET reviewed = true;
GRANT INSERT ON public.staged_products TO authenticated;
CREATE POLICY staged_products_assistant_submit ON public.staged_products
  FOR INSERT TO authenticated
  WITH CHECK (submitted_by = auth.uid() AND reviewed = false AND linked_barcode IS NULL AND linked_at IS NULL AND submission_source = 'assistant');