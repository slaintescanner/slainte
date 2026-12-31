CREATE TABLE public.ai_consents (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  purpose text NOT NULL CHECK (purpose IN ('label_photos', 'shop_screenshots', 'agent')),
  version integer NOT NULL CHECK (version >= 1),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, purpose)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_consents TO authenticated;
GRANT ALL ON public.ai_consents TO service_role;

ALTER TABLE public.ai_consents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "People read their own AI consents" ON public.ai_consents
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "People give their own AI consents" ON public.ai_consents
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "People renew their own AI consents" ON public.ai_consents
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "People withdraw their own AI consents" ON public.ai_consents
  FOR DELETE TO authenticated USING (auth.uid() = user_id);