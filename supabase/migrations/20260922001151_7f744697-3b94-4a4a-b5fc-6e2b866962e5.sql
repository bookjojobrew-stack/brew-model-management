CREATE TABLE public.work_project_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.work_projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX work_project_images_project_idx ON public.work_project_images (project_id, sort_order);

GRANT SELECT ON public.work_project_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_project_images TO authenticated;
GRANT ALL ON public.work_project_images TO service_role;

ALTER TABLE public.work_project_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "work images public read for published projects"
ON public.work_project_images FOR SELECT
TO anon, authenticated
USING (EXISTS (
  SELECT 1 FROM public.work_projects p
  WHERE p.id = work_project_images.project_id AND p.published = true
));

CREATE POLICY "admins manage work project images"
ON public.work_project_images FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());