REVOKE ALL ON public.submission_upload_batches FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.submission_upload_batches TO service_role;