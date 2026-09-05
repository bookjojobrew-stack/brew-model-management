ALTER TABLE public.models
  ADD COLUMN IF NOT EXISTS youtube text,
  ADD COLUMN IF NOT EXISTS facebook text,
  ADD COLUMN IF NOT EXISTS x_url text,
  ADD COLUMN IF NOT EXISTS website text,
  ADD COLUMN IF NOT EXISTS video_url text;

ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS start_time text,
  ADD COLUMN IF NOT EXISTS end_time_of_day text;

ALTER TABLE public.model_calendar_events
  ADD COLUMN IF NOT EXISTS start_time text;