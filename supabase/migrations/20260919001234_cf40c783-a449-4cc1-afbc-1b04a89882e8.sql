CREATE TABLE public.work_projects (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  client text,
  category text NOT NULL DEFAULT 'Campaign',
  description text,
  cover_image text,
  video_url text,
  project_date date,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.work_projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_projects TO authenticated;
GRANT ALL ON public.work_projects TO service_role;

ALTER TABLE public.work_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public reads published work" ON public.work_projects
FOR SELECT TO anon, authenticated USING (published = true);

CREATE POLICY "admins read all work" ON public.work_projects
FOR SELECT TO authenticated USING (public.is_admin());

CREATE POLICY "admins insert work" ON public.work_projects
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "admins update work" ON public.work_projects
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admins delete work" ON public.work_projects
FOR DELETE TO authenticated USING (public.is_admin());

CREATE TRIGGER update_work_projects_updated_at BEFORE UPDATE ON public.work_projects
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "admins read work images" ON storage.objects
FOR SELECT TO authenticated USING (bucket_id = 'work-images' AND public.is_admin());

CREATE POLICY "admins write work images" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'work-images' AND public.is_admin());

CREATE POLICY "admins update work images" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'work-images' AND public.is_admin()) WITH CHECK (bucket_id = 'work-images' AND public.is_admin());

CREATE POLICY "admins delete work images" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'work-images' AND public.is_admin());