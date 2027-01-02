ALTER TABLE public.assistant_conversations ADD CONSTRAINT assistant_conversations_id_user_key UNIQUE (id, user_id);
ALTER TABLE public.assistant_conversation_messages
  ADD CONSTRAINT assistant_conversation_messages_owner_fkey FOREIGN KEY (conversation_id, user_id)
  REFERENCES public.assistant_conversations (id, user_id) ON DELETE CASCADE;
ALTER TABLE public.assistant_conversation_day_notes
  ADD CONSTRAINT assistant_conversation_day_notes_owner_fkey FOREIGN KEY (conversation_id, user_id)
  REFERENCES public.assistant_conversations (id, user_id) ON DELETE CASCADE;