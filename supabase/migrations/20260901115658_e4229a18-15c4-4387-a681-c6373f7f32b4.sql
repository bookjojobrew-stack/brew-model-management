DROP POLICY IF EXISTS "only admins write roles" ON public.user_roles;

CREATE POLICY "only admins insert roles" ON public.user_roles
AS RESTRICTIVE FOR INSERT TO anon, authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "only admins update roles" ON public.user_roles
AS RESTRICTIVE FOR UPDATE TO anon, authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "only admins delete roles" ON public.user_roles
AS RESTRICTIVE FOR DELETE TO anon, authenticated
USING (public.is_admin());
