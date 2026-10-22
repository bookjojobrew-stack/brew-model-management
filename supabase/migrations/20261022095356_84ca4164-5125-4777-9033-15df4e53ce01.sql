GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
DROP POLICY "public read model images" ON storage.objects;
CREATE POLICY "public read published model images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'model-images' AND EXISTS (SELECT 1 FROM public.models m WHERE m.id::text = (storage.foldername(objects.name))[1] AND m.published AND NOT m.archived));
CREATE POLICY "staff read model images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'model-images' AND public.is_admin());