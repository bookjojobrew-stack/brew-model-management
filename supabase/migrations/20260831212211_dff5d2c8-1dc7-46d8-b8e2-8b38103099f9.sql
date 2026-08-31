CREATE TABLE public.model_payout_details (
  model_id uuid PRIMARY KEY REFERENCES public.models(id) ON DELETE CASCADE,
  bank_name text,
  bank_account_name text,
  bank_account_number text,
  bank_branch_code text,
  mobile_money_number text,
  payout_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_payout_details TO authenticated;
GRANT ALL ON public.model_payout_details TO service_role;

ALTER TABLE public.model_payout_details ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins manage payout details" ON public.model_payout_details
  FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE TRIGGER model_payout_details_updated BEFORE UPDATE ON public.model_payout_details
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.model_payout_details (model_id, bank_name, bank_account_name, bank_account_number, bank_branch_code, mobile_money_number, payout_notes)
SELECT id, bank_name, bank_account_name, bank_account_number, bank_branch_code, mobile_money_number, payout_notes
FROM public.models
WHERE bank_name IS NOT NULL OR bank_account_name IS NOT NULL OR bank_account_number IS NOT NULL
   OR bank_branch_code IS NOT NULL OR mobile_money_number IS NOT NULL OR payout_notes IS NOT NULL;

ALTER TABLE public.models
  DROP COLUMN bank_name,
  DROP COLUMN bank_account_name,
  DROP COLUMN bank_account_number,
  DROP COLUMN bank_branch_code,
  DROP COLUMN mobile_money_number,
  DROP COLUMN payout_notes;