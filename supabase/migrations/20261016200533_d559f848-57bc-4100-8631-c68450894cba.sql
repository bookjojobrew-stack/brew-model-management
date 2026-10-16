ALTER TABLE public.models ADD COLUMN IF NOT EXISTS email text;
CREATE UNIQUE INDEX IF NOT EXISTS models_email_lower_key ON public.models (lower(email)) WHERE email IS NOT NULL;

CREATE OR REPLACE FUNCTION public.claim_model_profile()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  _confirmed boolean;
  _model uuid;
BEGIN
  IF auth.uid() IS NULL OR _email = '' THEN RETURN NULL; END IF;
  SELECT id INTO _model FROM public.models WHERE user_id = auth.uid() LIMIT 1;
  IF _model IS NOT NULL THEN RETURN _model; END IF;
  SELECT email_confirmed_at IS NOT NULL INTO _confirmed FROM auth.users WHERE id = auth.uid();
  IF NOT coalesce(_confirmed, false) THEN RETURN NULL; END IF;
  UPDATE public.models SET user_id = auth.uid()
    WHERE lower(email) = _email AND user_id IS NULL
    RETURNING id INTO _model;
  IF _model IS NOT NULL THEN
    UPDATE public.applications SET user_id = auth.uid()
      WHERE lower(email) = _email AND user_id IS NULL;
  END IF;
  RETURN _model;
END; $$;

REVOKE EXECUTE ON FUNCTION public.claim_model_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_model_profile() TO authenticated;