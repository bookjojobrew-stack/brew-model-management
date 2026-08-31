CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  sender_role text NOT NULL CHECK (sender_role IN ('admin','model')),
  sender_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_name text,
  body text NOT NULL CHECK (length(btrim(body)) > 0),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX messages_model_created_idx ON public.messages (model_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins manage messages thread" ON public.messages
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "models read own thread" ON public.messages
  FOR SELECT TO authenticated USING (model_id = current_model_id());

CREATE POLICY "models send in own thread" ON public.messages
  FOR INSERT TO authenticated
  WITH CHECK (model_id = current_model_id() AND sender_role = 'model' AND sender_id = auth.uid());

CREATE POLICY "models mark agency messages read" ON public.messages
  FOR UPDATE TO authenticated
  USING (model_id = current_model_id() AND sender_role = 'admin')
  WITH CHECK (model_id = current_model_id() AND sender_role = 'admin');

CREATE TRIGGER messages_updated BEFORE UPDATE ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();