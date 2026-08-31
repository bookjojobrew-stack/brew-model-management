ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS age text,
  ADD COLUMN IF NOT EXISTS headshot_original_url text,
  ADD COLUMN IF NOT EXISTS fullbody_original_url text;