-- 1. Trigger-only SECURITY DEFINER function should not be callable by app users
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- 2. Site settings: only expose the known public content keys
DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
CREATE POLICY "public read public settings"
ON public.site_settings
FOR SELECT
TO anon, authenticated
USING (key IN ('home', 'about', 'contact'));

-- 3. Submissions bucket: scope uploads to an owner/random folder, no overwrite or delete
DROP POLICY IF EXISTS "anyone upload submissions" ON storage.objects;

CREATE POLICY "authenticated upload own submissions"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'submissions'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "anon upload submissions to random folder"
ON storage.objects
FOR INSERT
TO anon
WITH CHECK (
  bucket_id = 'submissions'
  AND (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
);

CREATE POLICY "admins update submissions"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'submissions' AND public.is_admin())
WITH CHECK (bucket_id = 'submissions' AND public.is_admin());

CREATE POLICY "admins delete submissions"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'submissions' AND public.is_admin());

-- 4. Applications: owners (by email) can read their own submission, admins keep full access
CREATE POLICY "applicants read own applications"
ON public.applications
FOR SELECT
TO authenticated
USING (lower(email) = lower(coalesce((auth.jwt() ->> 'email'), '')));