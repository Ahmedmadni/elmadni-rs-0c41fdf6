-- Track the actual date a property went live on the public site
ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS published_at timestamptz;

-- Backfill: currently visible listings keep their original publish date
UPDATE public.properties
SET published_at = created_at
WHERE published_at IS NULL
  AND published IS TRUE
  AND review_status = 'approved';

-- Set published_at automatically whenever a property becomes publicly visible
CREATE OR REPLACE FUNCTION public.set_property_published_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.published AND NEW.review_status = 'approved' THEN
    IF TG_OP = 'INSERT'
       OR NOT (OLD.published AND OLD.review_status = 'approved') THEN
      NEW.published_at := now();
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_property_published_at ON public.properties;
CREATE TRIGGER trg_set_property_published_at
BEFORE INSERT OR UPDATE OF published, review_status ON public.properties
FOR EACH ROW EXECUTE FUNCTION public.set_property_published_at();

COMMENT ON COLUMN public.properties.published_at IS 'Timestamp of the moment the property actually became publicly visible (approved + published)';