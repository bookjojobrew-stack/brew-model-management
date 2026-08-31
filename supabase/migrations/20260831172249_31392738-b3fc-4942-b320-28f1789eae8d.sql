CREATE OR REPLACE FUNCTION public.current_model_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT id FROM public.models WHERE user_id = auth.uid() LIMIT 1;
$$;