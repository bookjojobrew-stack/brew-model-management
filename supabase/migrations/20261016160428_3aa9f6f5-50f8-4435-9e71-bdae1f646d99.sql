CREATE TABLE public.model_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'sent',
  signed_name text,
  signed_at timestamptz,
  signed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_contracts TO authenticated;
GRANT ALL ON public.model_contracts TO service_role;
ALTER TABLE public.model_contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage contracts" ON public.model_contracts FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Models read own contracts" ON public.model_contracts FOR SELECT TO authenticated USING (model_id = public.current_model_id());

CREATE OR REPLACE FUNCTION public.sign_model_contract(_contract_id uuid, _name text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF length(trim(coalesce(_name,''))) < 2 THEN RAISE EXCEPTION 'Please type your full name'; END IF;
  UPDATE public.model_contracts
    SET status='signed', signed_name=trim(_name), signed_at=now(), signed_by=auth.uid()
    WHERE id=_contract_id AND model_id=public.current_model_id() AND status <> 'signed';
  IF NOT FOUND THEN RAISE EXCEPTION 'Contract not found or already signed'; END IF;
END; $$;
REVOKE ALL ON FUNCTION public.sign_model_contract(uuid,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.sign_model_contract(uuid,text) TO authenticated;

CREATE TRIGGER model_contracts_updated BEFORE UPDATE ON public.model_contracts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();