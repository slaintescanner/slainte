DROP POLICY IF EXISTS nura_product_corrections_insert_own ON public.nura_product_corrections;
CREATE POLICY nura_product_corrections_insert_own ON public.nura_product_corrections
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id AND status = 'pending' AND reviewed_at IS NULL);

CREATE OR REPLACE FUNCTION public.guard_scan_fields()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.score := NULL;
      IF NEW.created_at IS NULL OR NEW.created_at > now() OR NEW.created_at < now() - interval '90 days' THEN
        NEW.created_at := now();
      END IF;
    ELSE
      NEW.score := OLD.score;
      NEW.score_breakdown := OLD.score_breakdown;
      IF NEW.created_at IS NULL OR NEW.created_at > now() OR NEW.created_at < now() - interval '90 days' THEN
        NEW.created_at := OLD.created_at;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;