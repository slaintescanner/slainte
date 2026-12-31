DROP POLICY IF EXISTS "Members read their own workouts" ON public.workout_entries;
DROP POLICY IF EXISTS "Members add their own workouts" ON public.workout_entries;
DROP POLICY IF EXISTS "Members change their own workouts" ON public.workout_entries;
REVOKE SELECT, INSERT, UPDATE ON public.workout_entries FROM authenticated, anon;
REVOKE DELETE ON public.workout_entries FROM anon;

DROP POLICY IF EXISTS "Members read their own targets" ON public.member_targets;
DROP POLICY IF EXISTS "Members add their own targets" ON public.member_targets;
DROP POLICY IF EXISTS "Members change their own targets" ON public.member_targets;
REVOKE SELECT, INSERT, UPDATE ON public.member_targets FROM authenticated, anon;
REVOKE DELETE ON public.member_targets FROM anon;

DROP POLICY IF EXISTS "Own chat: add" ON public.assistant_messages;
REVOKE INSERT, UPDATE ON public.assistant_messages FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.guard_welcome_email_stamp()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'UPDATE' THEN
      NEW.welcome_email_sent_at := OLD.welcome_email_sent_at;
    ELSE
      NEW.welcome_email_sent_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_welcome_email_stamp ON public.profiles;
CREATE TRIGGER guard_welcome_email_stamp
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_welcome_email_stamp();