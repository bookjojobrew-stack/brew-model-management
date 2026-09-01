-- Harden user_roles against self privilege escalation (defense in depth)
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

DROP POLICY IF EXISTS "only admins write roles" ON public.user_roles;
CREATE POLICY "only admins write roles"
ON public.user_roles
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (
  (current_setting('request.method', true) IS NULL)
  OR public.is_admin()
  OR (SELECT true WHERE false)
)
WITH CHECK (public.is_admin());

-- Ensure model-images object writes stay admin-only
DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
CREATE POLICY "admins write model images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'model-images' AND public.is_admin());

DROP POLICY IF EXISTS "admins update model images" ON storage.objects;
CREATE POLICY "admins update model images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin())
WITH CHECK (bucket_id = 'model-images' AND public.is_admin());

DROP POLICY IF EXISTS "admins delete model images" ON storage.objects;
CREATE POLICY "admins delete model images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin());
