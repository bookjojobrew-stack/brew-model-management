DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
DROP POLICY IF EXISTS "admins update model images" ON storage.objects;

CREATE POLICY "admins write model images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (
    SELECT 1 FROM public.models m
    WHERE m.id = ((storage.foldername(name))[1])::uuid
  )
);

CREATE POLICY "admins update model images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin())
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (
    SELECT 1 FROM public.models m
    WHERE m.id = ((storage.foldername(name))[1])::uuid
  )
);