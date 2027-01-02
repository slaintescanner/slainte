CREATE TABLE public.assistant_day_notes (
  user_id uuid NOT NULL,
  day date NOT NULL,
  note text NOT NULL CHECK (char_length(note) BETWEEN 1 AND 1200),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

ALTER TABLE public.assistant_day_notes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, DELETE ON public.assistant_day_notes TO authenticated;
GRANT ALL ON public.assistant_day_notes TO service_role;

CREATE POLICY "Members read their own day notes" ON public.assistant_day_notes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Members delete their own day notes" ON public.assistant_day_notes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);