DROP POLICY "anyone can apply" ON public.applications;
DROP POLICY "anyone can apply as scout" ON public.scout_applications;
DROP POLICY "anyone can enquire" ON public.bookings;
DROP POLICY "anyone can submit valid contact messages" ON public.contact_messages;
DROP FUNCTION public.validate_submission_image();
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.validate_application_guardian() FROM PUBLIC, anon, authenticated;
