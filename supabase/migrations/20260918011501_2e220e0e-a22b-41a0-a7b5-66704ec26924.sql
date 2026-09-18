-- 1) Approval tokens on account_requests must never be readable through the API.
REVOKE SELECT (decision_token) ON public.account_requests FROM anon, authenticated;

-- 2) Payout details stay admin-only; remove any lingering anonymous privileges.
REVOKE ALL ON public.model_payout_details FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_payout_details TO authenticated;
GRANT ALL ON public.model_payout_details TO service_role;

-- 3) Strict, canonical path validation for model image objects.
CREATE OR REPLACE FUNCTION public.model_image_path_is_public(object_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.models m
    WHERE (storage.foldername(object_name))[1] ~*
            '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      AND array_length(storage.foldername(object_name), 1) = 1
      AND m.id = ((storage.foldername(object_name))[1])::uuid
      AND m.published
      AND NOT m.archived
  )
$$;

GRANT EXECUTE ON FUNCTION public.model_image_path_is_public(text) TO anon, authenticated;

DROP POLICY IF EXISTS "public read model images" ON storage.objects;
CREATE POLICY "public read model images"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'model-images'
  AND (public.is_admin() OR public.model_image_path_is_public(name))
);

-- Uploads and renames must follow the <model-uuid>/<file> convention.
DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
CREATE POLICY "admins write model images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~*
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.models m WHERE m.id = ((storage.foldername(name))[1])::uuid)
);

DROP POLICY IF EXISTS "admins update model images" ON storage.objects;
CREATE POLICY "admins update model images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin())
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~*
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.models m WHERE m.id = ((storage.foldername(name))[1])::uuid)
);