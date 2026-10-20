CREATE TABLE public.scout_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scout_id uuid NOT NULL REFERENCES public.scout_applications(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'sent',
  signed_name text,
  signed_at timestamptz,
  signed_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scout_contracts TO authenticated;
GRANT ALL ON public.scout_contracts TO service_role;
ALTER TABLE public.scout_contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "staff manage scout contracts" ON public.scout_contracts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'))
  WITH CHECK (public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'staff'));

CREATE POLICY "scouts read own contracts" ON public.scout_contracts FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.scout_applications s WHERE s.id = scout_id AND s.user_id = auth.uid() AND s.status = 'approved'));

CREATE TRIGGER update_scout_contracts_updated_at BEFORE UPDATE ON public.scout_contracts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.sign_scout_contract(_contract_id uuid, _name text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Please sign in'; END IF;
  IF length(trim(coalesce(_name,''))) < 2 THEN RAISE EXCEPTION 'Please type your full name'; END IF;
  UPDATE public.scout_contracts c
    SET status='signed', signed_name=trim(_name), signed_at=now(), signed_by=auth.uid()
    WHERE c.id=_contract_id AND c.status <> 'signed'
      AND EXISTS (SELECT 1 FROM public.scout_applications s WHERE s.id=c.scout_id AND s.user_id=auth.uid() AND s.status='approved');
  IF NOT FOUND THEN RAISE EXCEPTION 'Contract not found or already signed'; END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.sign_scout_contract(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.sign_scout_contract(uuid, text) TO authenticated;