CREATE TABLE public.assistant_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  list jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assistant_messages_user_created_idx ON public.assistant_messages (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_messages TO authenticated;
GRANT ALL ON public.assistant_messages TO service_role;
ALTER TABLE public.assistant_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own chat: read" ON public.assistant_messages FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own chat: add" ON public.assistant_messages FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own chat: delete" ON public.assistant_messages FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.assistant_memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  fact text NOT NULL CHECK (char_length(fact) BETWEEN 1 AND 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assistant_memories_user_created_idx ON public.assistant_memories (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.assistant_memories TO authenticated;
GRANT ALL ON public.assistant_memories TO service_role;
ALTER TABLE public.assistant_memories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own memory: read" ON public.assistant_memories FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own memory: add" ON public.assistant_memories FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own memory: delete" ON public.assistant_memories FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.shopping_list_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  shop text NOT NULL,
  name text NOT NULL,
  brand text,
  score integer,
  image_url text,
  url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'added', 'failed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, shop, url)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.shopping_list_items TO authenticated;
GRANT ALL ON public.shopping_list_items TO service_role;
ALTER TABLE public.shopping_list_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own list: read" ON public.shopping_list_items FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own list: add" ON public.shopping_list_items FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own list: change" ON public.shopping_list_items FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own list: delete" ON public.shopping_list_items FOR DELETE TO authenticated USING (user_id = (select auth.uid()));