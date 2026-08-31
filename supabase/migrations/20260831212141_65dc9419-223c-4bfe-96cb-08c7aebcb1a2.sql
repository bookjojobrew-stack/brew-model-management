CREATE TABLE public.model_calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  kind text NOT NULL DEFAULT 'shoot' CHECK (kind IN ('shoot','unavailable')),
  title text,
  start_date date NOT NULL,
  end_date date,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','declined','cancelled')),
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_calendar_events TO authenticated;
GRANT ALL ON public.model_calendar_events TO service_role;

ALTER TABLE public.model_calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins manage calendar" ON public.model_calendar_events
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "models read own calendar" ON public.model_calendar_events
  FOR SELECT TO authenticated USING (model_id = current_model_id());

CREATE POLICY "models add own calendar" ON public.model_calendar_events
  FOR INSERT TO authenticated WITH CHECK (model_id = current_model_id());

CREATE POLICY "models update own calendar" ON public.model_calendar_events
  FOR UPDATE TO authenticated USING (model_id = current_model_id()) WITH CHECK (model_id = current_model_id());

CREATE POLICY "models delete own calendar" ON public.model_calendar_events
  FOR DELETE TO authenticated USING (model_id = current_model_id());

CREATE INDEX model_calendar_events_model_date_idx ON public.model_calendar_events (model_id, start_date);

CREATE TRIGGER model_calendar_events_updated BEFORE UPDATE ON public.model_calendar_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();