ALTER TABLE public.assistant_messages ADD COLUMN IF NOT EXISTS blocks jsonb;
ALTER TABLE public.workout_entries ADD COLUMN IF NOT EXISTS plan jsonb;