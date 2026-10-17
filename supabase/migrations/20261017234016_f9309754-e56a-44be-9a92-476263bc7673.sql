CREATE TABLE public.scout_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  city text,
  country text,
  instagram text,
  experience text,
  about text,
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.scout_applications TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.scout_applications TO authenticated;
GRANT ALL ON public.scout_applications TO service_role;
ALTER TABLE public.scout_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can apply as scout" ON public.scout_applications FOR INSERT TO anon, authenticated
  WITH CHECK (status = 'new' AND admin_notes IS NULL AND length(trim(full_name)) > 1 AND position('@' in email) > 1);
CREATE POLICY "staff read scouts" ON public.scout_applications FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "staff update scouts" ON public.scout_applications FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "staff delete scouts" ON public.scout_applications FOR DELETE TO authenticated USING (public.is_admin());
CREATE TRIGGER scout_applications_updated BEFORE UPDATE ON public.scout_applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();