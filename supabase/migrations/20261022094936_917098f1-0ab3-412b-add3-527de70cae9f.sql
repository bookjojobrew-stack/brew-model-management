ALTER TABLE public.applications ADD COLUMN guardian_full_name text, ADD COLUMN guardian_email text, ADD COLUMN guardian_phone text, ADD COLUMN guardian_consent boolean NOT NULL DEFAULT false;
CREATE TABLE public.submission_upload_batches (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), folder uuid NOT NULL UNIQUE, token_hash text NOT NULL, paths text[] NOT NULL, expires_at timestamptz NOT NULL, used_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.submission_upload_batches TO service_role;
ALTER TABLE public.submission_upload_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service manages upload batches" ON public.submission_upload_batches TO service_role USING (true) WITH CHECK (true);
CREATE TRIGGER submission_upload_batches_updated BEFORE UPDATE ON public.submission_upload_batches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE OR REPLACE FUNCTION public.validate_application_guardian() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
IF ((NEW.age ~ '^[0-9]+$' AND NEW.age::integer < 18) OR (NEW.date_of_birth IS NOT NULL AND NEW.date_of_birth > (current_date - interval '18 years')::date)) AND (length(trim(coalesce(NEW.guardian_full_name,''))) < 2 OR coalesce(NEW.guardian_email,'') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR length(trim(coalesce(NEW.guardian_phone,''))) < 5 OR NOT NEW.guardian_consent) THEN RAISE EXCEPTION 'Parent or guardian details and consent are required for applicants under 18'; END IF;
RETURN NEW; END $$;
CREATE TRIGGER validate_application_guardian BEFORE INSERT OR UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.validate_application_guardian();
ALTER POLICY "anyone can apply as scout" ON public.scout_applications WITH CHECK (status = 'new' AND admin_notes IS NULL AND length(trim(full_name)) > 1 AND position('@' in email) > 1 AND (user_id IS NULL OR user_id = auth.uid()));
DROP POLICY IF EXISTS "anon upload submissions to random folder" ON storage.objects;
CREATE OR REPLACE FUNCTION public.validate_submission_image() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
IF NEW.bucket_id = 'submissions' AND coalesce(NEW.metadata->>'mimetype','') NOT IN ('image/jpeg','image/png','image/webp','image/heic','image/heif') THEN RAISE EXCEPTION 'Only JPEG, PNG, WebP, HEIC and HEIF photos are accepted'; END IF; RETURN NEW; END $$;
