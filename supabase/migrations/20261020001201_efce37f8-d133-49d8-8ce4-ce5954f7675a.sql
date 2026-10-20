ALTER TABLE public.scout_applications ADD COLUMN IF NOT EXISTS user_id uuid;

CREATE OR REPLACE FUNCTION public.claim_scout_profile()
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _email text; _id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RETURN NULL; END IF;
  SELECT id INTO _id FROM public.scout_applications WHERE user_id = auth.uid() AND status = 'approved' LIMIT 1;
  IF _id IS NOT NULL THEN RETURN _id; END IF;
  SELECT email INTO _email FROM auth.users WHERE id = auth.uid() AND email_confirmed_at IS NOT NULL;
  IF _email IS NULL THEN RETURN NULL; END IF;
  UPDATE public.scout_applications SET user_id = auth.uid()
   WHERE id = (SELECT id FROM public.scout_applications
               WHERE lower(email) = lower(_email) AND status = 'approved' AND user_id IS NULL
               ORDER BY created_at DESC LIMIT 1)
  RETURNING id INTO _id;
  RETURN _id;
END $$;
REVOKE ALL ON FUNCTION public.claim_scout_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_scout_profile() TO authenticated;

CREATE OR REPLACE FUNCTION public.is_scout()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.scout_applications WHERE user_id = auth.uid() AND status = 'approved')
$$;
REVOKE ALL ON FUNCTION public.is_scout() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_scout() TO authenticated;

CREATE OR REPLACE FUNCTION public.scout_bookings()
RETURNS TABLE (id uuid, shoot_date date, shoot_location text, project_type text, model_name text, status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.id, b.shoot_date, b.shoot_location, b.project_type, m.name, b.status
  FROM public.bookings b LEFT JOIN public.models m ON m.id = b.model_id
  WHERE public.is_scout() AND b.status IN ('confirmed','completed')
  ORDER BY b.shoot_date NULLS LAST
$$;
REVOKE ALL ON FUNCTION public.scout_bookings() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.scout_bookings() TO authenticated;

CREATE POLICY "scouts read own application" ON public.scout_applications
  FOR SELECT TO authenticated USING (user_id = auth.uid());