CREATE TABLE public.account_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  full_name text,
  email text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  decision_token uuid NOT NULL DEFAULT gen_random_uuid(),
  decided_at timestamptz,
  decided_by uuid,
  admin_notes text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX account_requests_email_key ON public.account_requests (lower(email));
CREATE INDEX account_requests_status_idx ON public.account_requests (status);

GRANT SELECT, UPDATE ON public.account_requests TO authenticated;
GRANT ALL ON public.account_requests TO service_role;

ALTER TABLE public.account_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins manage account requests" ON public.account_requests
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TRIGGER account_requests_updated
  BEFORE UPDATE ON public.account_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();