CREATE TABLE public.assistant_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'New chat',
  named boolean NOT NULL DEFAULT false,
  pinned_at timestamptz,
  archived_at timestamptz,
  last_message_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT assistant_conversations_title_length CHECK (char_length(title) BETWEEN 1 AND 80)
);
CREATE INDEX assistant_conversations_user_idx ON public.assistant_conversations (user_id, created_at DESC);
GRANT ALL ON public.assistant_conversations TO service_role;
ALTER TABLE public.assistant_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own conversations: read" ON public.assistant_conversations FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own conversations: delete" ON public.assistant_conversations FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.assistant_conversation_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.assistant_conversations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  list jsonb,
  blocks jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX assistant_conversation_messages_thread_idx ON public.assistant_conversation_messages (conversation_id, created_at DESC);
CREATE INDEX assistant_conversation_messages_user_idx ON public.assistant_conversation_messages (user_id);
GRANT ALL ON public.assistant_conversation_messages TO service_role;
ALTER TABLE public.assistant_conversation_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own conversation messages: read" ON public.assistant_conversation_messages FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own conversation messages: delete" ON public.assistant_conversation_messages FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.assistant_conversation_day_notes (
  conversation_id uuid NOT NULL REFERENCES public.assistant_conversations(id) ON DELETE CASCADE,
  day date NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, day)
);
CREATE INDEX assistant_conversation_day_notes_user_idx ON public.assistant_conversation_day_notes (user_id);
GRANT ALL ON public.assistant_conversation_day_notes TO service_role;
ALTER TABLE public.assistant_conversation_day_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own conversation notes: read" ON public.assistant_conversation_day_notes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own conversation notes: delete" ON public.assistant_conversation_day_notes FOR DELETE TO authenticated USING (user_id = (select auth.uid()));