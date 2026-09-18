DROP POLICY IF EXISTS "public read model images" ON storage.objects;
CREATE POLICY "public read model images"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'model-images'
  AND (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.models m
      WHERE array_length(storage.foldername(objects.name), 1) = 1
        AND (storage.foldername(objects.name))[1] ~*
              '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND m.id = ((storage.foldername(objects.name))[1])::uuid
        AND m.published
        AND NOT m.archived
    )
  )
);

DROP FUNCTION IF EXISTS public.model_image_path_is_public(text);