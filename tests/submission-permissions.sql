-- Read-only checks; each row must return passed = true.
SELECT 'public forms cannot bypass server insertion' AS rule, NOT EXISTS (
 SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename IN ('applications','scout_applications','bookings','contact_messages') AND cmd IN ('INSERT','ALL') AND roles && ARRAY['anon','public']::name[]
) AS passed
UNION ALL SELECT 'authenticated form insertion is staff-only', NOT EXISTS (
 SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename IN ('applications','scout_applications','bookings','contact_messages') AND cmd IN ('INSERT','ALL') AND roles && ARRAY['authenticated']::name[] AND coalesce(with_check,'') NOT LIKE '%is_admin()%'
)
UNION ALL SELECT 'upload batches are private', (SELECT relrowsecurity FROM pg_class WHERE oid='public.submission_upload_batches'::regclass) AND NOT has_table_privilege('anon','public.submission_upload_batches','SELECT') AND NOT has_table_privilege('authenticated','public.submission_upload_batches','SELECT')
UNION ALL SELECT 'guardian validation is enforced', EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='public.applications'::regclass AND tgname='validate_application_guardian' AND tgenabled='O')
UNION ALL SELECT 'submissions are private and limited to 50MB', EXISTS (SELECT 1 FROM storage.buckets WHERE id='submissions' AND NOT public AND file_size_limit=52428800 AND allowed_mime_types @> ARRAY['image/jpeg','image/png','image/webp','image/heic','image/heif']::text[] AND cardinality(allowed_mime_types)=5)
UNION ALL SELECT 'anonymous direct photo uploads are disabled', NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND cmd IN ('INSERT','ALL') AND roles && ARRAY['anon','public']::name[])
UNION ALL SELECT 'public model photo reads are visibility gated', EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND policyname='public read published model images' AND qual LIKE '%published%' AND qual LIKE '%NOT m.archived%')
UNION ALL SELECT 'portal public wrappers are not security definer', NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.prosecdef AND has_function_privilege('authenticated',p.oid,'EXECUTE'));
