CREATE OR REPLACE FUNCTION private.is_agency_staff() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','staff')) $$;
REVOKE ALL ON FUNCTION private.is_agency_staff() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_agency_staff() TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$ SELECT private.is_agency_staff() $$;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;