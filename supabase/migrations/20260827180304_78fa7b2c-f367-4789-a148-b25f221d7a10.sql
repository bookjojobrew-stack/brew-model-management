
CREATE POLICY "public read model images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'model-images');
CREATE POLICY "admins write model images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'model-images' AND public.is_admin());
CREATE POLICY "admins update model images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'model-images' AND public.is_admin());
CREATE POLICY "admins delete model images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'model-images' AND public.is_admin());
CREATE POLICY "anyone upload submissions" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'submissions');
CREATE POLICY "admins read submissions" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'submissions' AND public.is_admin());
