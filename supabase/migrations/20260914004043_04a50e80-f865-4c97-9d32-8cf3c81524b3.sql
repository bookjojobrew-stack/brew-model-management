DROP POLICY IF EXISTS "public read model images" ON storage.objects;

-- Public/anon read only for images whose first folder is a published, non-archived model.
CREATE POLICY "public read model images" ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'model-images'
  AND (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.models m
      WHERE m.id = (storage.foldername(name))[1]::uuid
        AND m.published
        AND NOT m.archived
    )
  )
);