CREATE OR REPLACE FUNCTION public.guard_scan_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.score := NULL;
      IF NEW.created_at IS NULL OR NEW.created_at > now() + interval '5 minutes' OR NEW.created_at < now() - interval '90 days' THEN
        NEW.created_at := now();
      END IF;
    ELSE
      NEW.score := OLD.score;
      NEW.score_breakdown := OLD.score_breakdown;
      IF NEW.created_at IS NULL OR NEW.created_at > now() + interval '5 minutes' OR NEW.created_at < now() - interval '90 days' THEN
        NEW.created_at := OLD.created_at;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_scan_fields ON public.scans;
CREATE TRIGGER guard_scan_fields
BEFORE INSERT OR UPDATE ON public.scans
FOR EACH ROW EXECUTE FUNCTION public.guard_scan_fields();

CREATE OR REPLACE FUNCTION public.guard_shopping_item_date()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.created_at := now();
    ELSE
      NEW.created_at := OLD.created_at;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_shopping_item_date ON public.shopping_list_items;
CREATE TRIGGER guard_shopping_item_date
BEFORE INSERT OR UPDATE ON public.shopping_list_items
FOR EACH ROW EXECUTE FUNCTION public.guard_shopping_item_date();

CREATE OR REPLACE FUNCTION public.guard_workout_completed_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF NEW.status = 'completed' THEN
      IF TG_OP = 'UPDATE' AND OLD.status = 'completed' AND OLD.completed_at IS NOT NULL THEN
        NEW.completed_at := OLD.completed_at;
      ELSE
        NEW.completed_at := now();
      END IF;
    ELSE
      NEW.completed_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_workout_completed_at ON public.workout_entries;
CREATE TRIGGER guard_workout_completed_at
BEFORE INSERT OR UPDATE ON public.workout_entries
FOR EACH ROW EXECUTE FUNCTION public.guard_workout_completed_at();