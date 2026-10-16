CREATE TYPE public.app_role AS ENUM ('admin','staff');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin','staff'));
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  categories text[] NOT NULL DEFAULT '{}',
  location text NOT NULL DEFAULT 'Accra',
  bio text,
  cover_image text,
  height text, bust text, waist text, hips text, shoe text,
  hair text, eyes text, dress_size text, age text,
  instagram text, tiktok text,
  availability text NOT NULL DEFAULT 'available',
  show_availability boolean NOT NULL DEFAULT true,
  featured boolean NOT NULL DEFAULT false,
  new_face boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT false,
  archived boolean NOT NULL DEFAULT false,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.models TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.models TO authenticated;
GRANT ALL ON public.models TO service_role;
ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published models" ON public.models FOR SELECT TO anon, authenticated USING (published = true AND archived = false);
CREATE POLICY "admins manage models" ON public.models FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE TRIGGER models_updated BEFORE UPDATE ON public.models FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.model_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt text,
  kind text NOT NULL DEFAULT 'editorial',
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX model_images_model_idx ON public.model_images(model_id);
GRANT SELECT ON public.model_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_images TO authenticated;
GRANT ALL ON public.model_images TO service_role;
ALTER TABLE public.model_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read images of published models" ON public.model_images FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.models m WHERE m.id = model_id AND m.published AND NOT m.archived));
CREATE POLICY "admins manage model images" ON public.model_images FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  date_of_birth date,
  gender text,
  country text,
  city text,
  phone text,
  email text NOT NULL,
  instagram text,
  tiktok text,
  height text, bust text, waist text, hips text, shoe text,
  hair text, eyes text,
  experience text,
  languages text,
  motivation text,
  prior_agency text,
  headshot_url text,
  fullbody_url text,
  profile_url text,
  extra_urls text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.applications TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can apply" ON public.applications FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins manage applications" ON public.applications FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE TRIGGER applications_updated BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE SEQUENCE public.booking_ref_seq START 1001;
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE DEFAULT ('BRW-' || to_char(now(),'YY') || '-' || lpad(nextval('public.booking_ref_seq')::text, 4, '0')),
  company text NOT NULL,
  contact_person text NOT NULL,
  email text NOT NULL,
  phone text,
  country text,
  brand text,
  project_type text,
  preferred_model text,
  model_id uuid REFERENCES public.models(id) ON DELETE SET NULL,
  models_required text,
  shoot_date date,
  shoot_location text,
  duration text,
  usage_rights text,
  budget_range text,
  description text,
  reference_urls text[] NOT NULL DEFAULT '{}',
  consent boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new',
  assigned_models text,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT USAGE ON SEQUENCE public.booking_ref_seq TO anon, authenticated, service_role;
GRANT INSERT ON public.bookings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can enquire" ON public.bookings FOR INSERT TO anon, authenticated WITH CHECK (consent = true);
CREATE POLICY "admins manage bookings" ON public.bookings FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE TRIGGER bookings_updated BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  category text NOT NULL DEFAULT 'General enquiry',
  subject text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can contact" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins manage messages" ON public.contact_messages FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE public.news (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  excerpt text,
  body text,
  cover_image text,
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.news TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.news TO authenticated;
GRANT ALL ON public.news TO service_role;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published news" ON public.news FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "admins manage news" ON public.news FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE TRIGGER news_updated BEFORE UPDATE ON public.news FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins manage settings" ON public.site_settings FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

INSERT INTO public.site_settings (key, value) VALUES
('contact', '{"email":"bookings@brewmodels.com","phone_gh":"+233 20 000 0000","phone_za":"+27 21 000 0000","instagram":"https://instagram.com/brewmodelmanagement","tiktok":"https://tiktok.com/@brewmodelmanagement","accra":"Accra, Ghana","capetown":"Cape Town, South Africa"}'),
('home', '{"statement":"MODELS. TALENT. VISION.","supporting":"Representing distinctive talent from Africa to the world."}'),
('about', '{"headline":"WE REPRESENT THE NEXT GENERATION OF AFRICAN TALENT."}');

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE POLICY "public read model images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'model-images');
CREATE POLICY "admins write model images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'model-images' AND public.is_admin());
CREATE POLICY "admins update model images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'model-images' AND public.is_admin());
CREATE POLICY "admins delete model images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'model-images' AND public.is_admin());
CREATE POLICY "anyone upload submissions" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'submissions');
CREATE POLICY "admins read submissions" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'submissions' AND public.is_admin());

INSERT INTO public.models (slug, name, categories, location, bio, cover_image, height, bust, waist, hips, shoe, hair, eyes, dress_size, age, availability, featured, new_face, published, sort_order) VALUES
('aya','AYA','{Women,Editorial}','Accra','Aya joined Brew in Accra and has quickly become one of the board''s most requested editorial faces.','/models/aya.jpg','178 cm','82 cm','61 cm','89 cm','40','Black','Brown','34','21','available',true,false,true,1),
('kwesi','KWESI','{Men,Editorial}','Cape Town','Kwesi works between Cape Town and Accra across tailoring campaigns and runway.','/models/kwesi.jpg','188 cm','96 cm','76 cm',NULL,'44','Black','Brown',NULL,'24','available',true,false,true,2),
('naledi','NALEDI','{Women,"New Faces"}','Cape Town','Newly scouted in Cape Town. Naledi is developing across digitals and commercial work.','/models/naledi.jpg','176 cm','80 cm','60 cm','88 cm','39','Black','Dark Brown','32','19','available',true,true,true,3),
('zuri','ZURI','{Women,Editorial,Commercial}','Accra','Zuri balances editorial bookings with beauty and commercial campaigns.','/models/zuri.jpg','177 cm','81 cm','62 cm','90 cm','40','Black','Brown','34','22','limited',true,false,true,4),
('tebogo','TEBOGO','{Men,"New Faces"}','Cape Town','A new face on the men''s board with a strong runway walk.','/models/tebogo.jpg','190 cm','98 cm','78 cm',NULL,'45','Black','Brown',NULL,'20','available',false,true,true,5),
('esi','ESI','{Women,Commercial}','Accra','Esi is a commercial specialist working across lifestyle, beauty and film.','/models/esi.jpg','174 cm','84 cm','64 cm','91 cm','39','Black','Hazel','36','23','available',true,false,true,6);

INSERT INTO public.model_images (model_id, url, alt, kind, sort_order)
SELECT m.id, m.cover_image, m.name || ' — editorial portrait for Brew Model Management', 'portrait', 0 FROM public.models m;
INSERT INTO public.model_images (model_id, url, alt, kind, sort_order)
SELECT m.id, '/models/about.jpg', m.name || ' — editorial campaign image', 'editorial', 1 FROM public.models m;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
CREATE POLICY "public read public settings"
ON public.site_settings
FOR SELECT
TO anon, authenticated
USING (key IN ('home', 'about', 'contact'));

DROP POLICY IF EXISTS "anyone upload submissions" ON storage.objects;

CREATE POLICY "authenticated upload own submissions"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'submissions'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "anon upload submissions to random folder"
ON storage.objects
FOR INSERT
TO anon
WITH CHECK (
  bucket_id = 'submissions'
  AND (storage.foldername(name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
);

CREATE POLICY "admins update submissions"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'submissions' AND public.is_admin())
WITH CHECK (bucket_id = 'submissions' AND public.is_admin());

CREATE POLICY "admins delete submissions"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'submissions' AND public.is_admin());

CREATE POLICY "applicants read own applications"
ON public.applications
FOR SELECT
TO authenticated
USING (lower(email) = lower(coalesce((auth.jwt() ->> 'email'), '')));

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role IN ('admin','staff')
  );
$function$;

ALTER TABLE public.models ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX IF NOT EXISTS models_user_id_key ON public.models(user_id) WHERE user_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.current_model_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.models WHERE user_id = auth.uid() LIMIT 1;
$$;
REVOKE EXECUTE ON FUNCTION public.current_model_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_model_id() TO authenticated, service_role;

CREATE POLICY "models read own profile" ON public.models
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  title text NOT NULL,
  client text,
  project_type text,
  location text,
  job_date date,
  end_date date,
  status text NOT NULL DEFAULT 'upcoming',
  rate_amount numeric(12,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT ALL ON public.jobs TO service_role;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage jobs" ON public.jobs FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "models read own jobs" ON public.jobs FOR SELECT TO authenticated USING (model_id = public.current_model_id());
CREATE TRIGGER jobs_updated BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX IF NOT EXISTS jobs_model_id_idx ON public.jobs(model_id);

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  job_id uuid REFERENCES public.jobs(id) ON DELETE SET NULL,
  amount numeric(12,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'pending',
  paid_at date,
  method text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage payments" ON public.payments FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "models read own payments" ON public.payments FOR SELECT TO authenticated USING (model_id = public.current_model_id());
CREATE TRIGGER payments_updated BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX IF NOT EXISTS payments_model_id_idx ON public.payments(model_id);

CREATE OR REPLACE FUNCTION public.current_model_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT id FROM public.models WHERE user_id = auth.uid() LIMIT 1;
$$;

CREATE POLICY "admins read profiles" ON public.profiles FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
GRANT INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;

ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS age text,
  ADD COLUMN IF NOT EXISTS headshot_original_url text,
  ADD COLUMN IF NOT EXISTS fullbody_original_url text;

ALTER TABLE public.models
  ADD COLUMN IF NOT EXISTS bank_name text,
  ADD COLUMN IF NOT EXISTS bank_account_name text,
  ADD COLUMN IF NOT EXISTS bank_account_number text,
  ADD COLUMN IF NOT EXISTS bank_branch_code text,
  ADD COLUMN IF NOT EXISTS mobile_money_number text,
  ADD COLUMN IF NOT EXISTS payout_notes text;

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS approved_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS approved_by uuid REFERENCES auth.users(id),
  ADD COLUMN IF NOT EXISTS payout_destination text;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS welcomed_at timestamp with time zone;

CREATE POLICY "own profile welcome update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());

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

alter table public.applications add column if not exists user_id uuid references auth.users(id) on delete set null;

drop policy if exists "applicants read own applications" on public.applications;
create policy "applicants read own applications"
on public.applications for select to authenticated
using (
  (user_id is not null and user_id = auth.uid())
  or (
    lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and coalesce(((auth.jwt() -> 'user_metadata') ->> 'email_verified')::boolean, false)
  )
);

drop policy if exists "anyone can apply" on public.applications;
create policy "anyone can apply"
on public.applications for insert to anon, authenticated
with check (
  (user_id is null or user_id = auth.uid())
  and char_length(email) between 5 and 200
  and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  and char_length(full_name) between 2 and 200
  and coalesce(char_length(motivation), 0) <= 4000
  and coalesce(char_length(experience), 0) <= 4000
  and coalesce(array_length(extra_urls, 1), 0) <= 10
);

drop policy if exists "anon upload submissions to random folder" on storage.objects;

create policy "uploaders update own submissions"
on storage.objects for update to authenticated
using (bucket_id = 'submissions' and owner = auth.uid() and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'submissions' and owner = auth.uid() and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploaders delete own submissions"
on storage.objects for delete to authenticated
using (bucket_id = 'submissions' and owner = auth.uid() and (storage.foldername(name))[1] = auth.uid()::text);

alter table public.applications alter column user_id set default auth.uid();

drop policy if exists "applicants read own applications" on public.applications;
create policy "applicants read own applications"
on public.applications for select to authenticated
using (user_id is not null and user_id = auth.uid());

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

REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

DROP POLICY IF EXISTS "only admins write roles" ON public.user_roles;
CREATE POLICY "only admins write roles"
ON public.user_roles
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (
  (current_setting('request.method', true) IS NULL)
  OR public.is_admin()
  OR (SELECT true WHERE false)
)
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
CREATE POLICY "admins write model images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'model-images' AND public.is_admin());

DROP POLICY IF EXISTS "admins update model images" ON storage.objects;
CREATE POLICY "admins update model images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin())
WITH CHECK (bucket_id = 'model-images' AND public.is_admin());

DROP POLICY IF EXISTS "admins delete model images" ON storage.objects;
CREATE POLICY "admins delete model images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin());

DROP POLICY IF EXISTS "only admins write roles" ON public.user_roles;

CREATE POLICY "only admins insert roles" ON public.user_roles
AS RESTRICTIVE FOR INSERT TO anon, authenticated
WITH CHECK (public.is_admin());

CREATE POLICY "only admins update roles" ON public.user_roles
AS RESTRICTIVE FOR UPDATE TO anon, authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "only admins delete roles" ON public.user_roles
AS RESTRICTIVE FOR DELETE TO anon, authenticated
USING (public.is_admin());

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

DROP POLICY IF EXISTS "authenticated upload own submissions" ON storage.objects;
DROP POLICY IF EXISTS "uploaders update own submissions" ON storage.objects;
DROP POLICY IF EXISTS "uploaders delete own submissions" ON storage.objects;

ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS availability text;

DROP POLICY IF EXISTS "public read model images" ON storage.objects;

CREATE POLICY "public read model images" ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'model-images'
  AND (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.models m
      WHERE m.id = (storage.foldername(name))[1]::uuid
        AND m.published
        AND NOT m.archived
    )
  )
);

REVOKE SELECT (decision_token) ON public.account_requests FROM anon, authenticated;

REVOKE ALL ON public.model_payout_details FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.model_payout_details TO authenticated;
GRANT ALL ON public.model_payout_details TO service_role;

CREATE OR REPLACE FUNCTION public.model_image_path_is_public(object_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.models m
    WHERE (storage.foldername(object_name))[1] ~*
            '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      AND array_length(storage.foldername(object_name), 1) = 1
      AND m.id = ((storage.foldername(object_name))[1])::uuid
      AND m.published
      AND NOT m.archived
  )
$$;

GRANT EXECUTE ON FUNCTION public.model_image_path_is_public(text) TO anon, authenticated;

DROP POLICY IF EXISTS "public read model images" ON storage.objects;
CREATE POLICY "public read model images"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'model-images'
  AND (public.is_admin() OR public.model_image_path_is_public(name))
);

DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
CREATE POLICY "admins write model images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~*
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.models m WHERE m.id = ((storage.foldername(name))[1])::uuid)
);

DROP POLICY IF EXISTS "admins update model images" ON storage.objects;
CREATE POLICY "admins update model images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin())
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~*
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.models m WHERE m.id = ((storage.foldername(name))[1])::uuid)
);

DROP POLICY IF EXISTS "public read model images" ON storage.objects;
CREATE POLICY "public read model images"
ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'model-images'
  AND (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.models m
      WHERE array_length(storage.foldername(objects.name), 1) = 1
        AND (storage.foldername(objects.name))[1] ~*
              '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND m.id = ((storage.foldername(objects.name))[1])::uuid
        AND m.published
        AND NOT m.archived
    )
  )
);

DROP FUNCTION IF EXISTS public.model_image_path_is_public(text);

DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
DROP POLICY IF EXISTS "admins update model images" ON storage.objects;

CREATE POLICY "admins write model images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (
    SELECT 1 FROM public.models m
    WHERE m.id = ((storage.foldername(name))[1])::uuid
  )
);

CREATE POLICY "admins update model images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND public.is_admin())
WITH CHECK (
  bucket_id = 'model-images'
  AND public.is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (
    SELECT 1 FROM public.models m
    WHERE m.id = ((storage.foldername(name))[1])::uuid
  )
);

CREATE TABLE public.work_projects (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  client text,
  category text NOT NULL DEFAULT 'Campaign',
  description text,
  cover_image text,
  video_url text,
  project_date date,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.work_projects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_projects TO authenticated;
GRANT ALL ON public.work_projects TO service_role;

ALTER TABLE public.work_projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public reads published work" ON public.work_projects
FOR SELECT TO anon, authenticated USING (published = true);

CREATE POLICY "admins read all work" ON public.work_projects
FOR SELECT TO authenticated USING (public.is_admin());

CREATE POLICY "admins insert work" ON public.work_projects
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

CREATE POLICY "admins update work" ON public.work_projects
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "admins delete work" ON public.work_projects
FOR DELETE TO authenticated USING (public.is_admin());

CREATE TRIGGER update_work_projects_updated_at BEFORE UPDATE ON public.work_projects
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "admins read work images" ON storage.objects
FOR SELECT TO authenticated USING (bucket_id = 'work-images' AND public.is_admin());

CREATE POLICY "admins write work images" ON storage.objects
FOR INSERT TO authenticated WITH CHECK (bucket_id = 'work-images' AND public.is_admin());

CREATE POLICY "admins update work images" ON storage.objects
FOR UPDATE TO authenticated USING (bucket_id = 'work-images' AND public.is_admin()) WITH CHECK (bucket_id = 'work-images' AND public.is_admin());

CREATE POLICY "admins delete work images" ON storage.objects
FOR DELETE TO authenticated USING (bucket_id = 'work-images' AND public.is_admin());

DROP POLICY IF EXISTS "admins write model images" ON storage.objects;
DROP POLICY IF EXISTS "admins update model images" ON storage.objects;

CREATE POLICY "admins write model images" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'model-images'
  AND is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.models m WHERE m.id = ((storage.foldername(objects.name))[1])::uuid)
);

CREATE POLICY "admins update model images" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'model-images' AND is_admin())
WITH CHECK (
  bucket_id = 'model-images'
  AND is_admin()
  AND array_length(storage.foldername(name), 1) = 1
  AND (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (SELECT 1 FROM public.models m WHERE m.id = ((storage.foldername(objects.name))[1])::uuid)
);

CREATE TABLE public.work_project_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.work_projects(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  alt TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX work_project_images_project_idx ON public.work_project_images (project_id, sort_order);

GRANT SELECT ON public.work_project_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_project_images TO authenticated;
GRANT ALL ON public.work_project_images TO service_role;

ALTER TABLE public.work_project_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "work images public read for published projects"
ON public.work_project_images FOR SELECT
TO anon, authenticated
USING (EXISTS (
  SELECT 1 FROM public.work_projects p
  WHERE p.id = work_project_images.project_id AND p.published = true
));

CREATE POLICY "admins manage work project images"
ON public.work_project_images FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "anyone can contact" ON public.contact_messages;

CREATE POLICY "anyone can submit valid contact messages"
ON public.contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (
  status = 'new'
  AND char_length(btrim(name)) BETWEEN 2 AND 120
  AND char_length(btrim(email)) BETWEEN 3 AND 254
  AND email ~* '^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$'
  AND category IN (
    'General enquiry',
    'Model booking',
    'Model application',
    'Partnership',
    'Media',
    'Other'
  )
  AND char_length(btrim(message)) BETWEEN 5 AND 5000
  AND (subject IS NULL OR char_length(btrim(subject)) BETWEEN 1 AND 200)
);