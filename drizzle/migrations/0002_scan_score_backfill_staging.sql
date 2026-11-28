CREATE TABLE public.scan_score_backfill (barcode text PRIMARY KEY, score integer NOT NULL);
GRANT ALL ON public.scan_score_backfill TO service_role;
ALTER TABLE public.scan_score_backfill ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.scan_score_backfill IS 'Temporary staging for filling missing scan scores; no app access.';