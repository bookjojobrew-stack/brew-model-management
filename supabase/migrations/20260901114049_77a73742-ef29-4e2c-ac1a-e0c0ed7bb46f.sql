ALTER TABLE public.model_images DROP CONSTRAINT model_images_model_id_fkey;
ALTER TABLE public.model_images ADD CONSTRAINT model_images_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE CASCADE;

ALTER TABLE public.jobs DROP CONSTRAINT jobs_model_id_fkey;
ALTER TABLE public.jobs ADD CONSTRAINT jobs_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE CASCADE;

ALTER TABLE public.payments DROP CONSTRAINT payments_model_id_fkey;
ALTER TABLE public.payments ADD CONSTRAINT payments_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE CASCADE;

ALTER TABLE public.payments DROP CONSTRAINT payments_job_id_fkey;
ALTER TABLE public.payments ADD CONSTRAINT payments_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON DELETE SET NULL;

ALTER TABLE public.messages DROP CONSTRAINT messages_model_id_fkey;
ALTER TABLE public.messages ADD CONSTRAINT messages_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE CASCADE;

ALTER TABLE public.model_calendar_events DROP CONSTRAINT model_calendar_events_model_id_fkey;
ALTER TABLE public.model_calendar_events ADD CONSTRAINT model_calendar_events_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE CASCADE;

ALTER TABLE public.model_payout_details DROP CONSTRAINT model_payout_details_model_id_fkey;
ALTER TABLE public.model_payout_details ADD CONSTRAINT model_payout_details_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE CASCADE;

ALTER TABLE public.bookings DROP CONSTRAINT bookings_model_id_fkey;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_model_id_fkey FOREIGN KEY (model_id) REFERENCES public.models(id) ON DELETE SET NULL;