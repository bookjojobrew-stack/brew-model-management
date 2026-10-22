CREATE TABLE public.public_submission_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email_hash text NOT NULL CHECK (length(email_hash)=64),
 ip_hash text NOT NULL CHECK (length(ip_hash)=64),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
REVOKE ALL ON public.public_submission_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.public_submission_events TO service_role;
ALTER TABLE public.public_submission_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX submission_email_time ON public.public_submission_events(email_hash, created_at);
CREATE INDEX submission_ip_time ON public.public_submission_events(ip_hash, created_at);
CREATE OR REPLACE FUNCTION private.touch_submission_event() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$ BEGIN NEW.updated_at = clock_timestamp(); RETURN NEW; END $$;
CREATE TRIGGER touch_submission_event BEFORE UPDATE ON public.public_submission_events FOR EACH ROW EXECUTE FUNCTION private.touch_submission_event();
CREATE OR REPLACE FUNCTION private.claim_public_submission(_email_hash text, _ip_hash text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE cutoff timestamptz;
BEGIN
 IF length(_email_hash) <> 64 OR length(_ip_hash) <> 64 OR _email_hash IS NULL OR _ip_hash IS NULL THEN RAISE EXCEPTION 'Invalid submission key'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('submission-email:' || _email_hash, 0));
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('submission-ip:' || _ip_hash, 0));
 cutoff := clock_timestamp() - interval '1 hour';
 IF (SELECT count(*) FROM public.public_submission_events WHERE email_hash = _email_hash AND created_at > cutoff) >= 3 THEN RETURN false; END IF;
 IF (SELECT count(*) FROM public.public_submission_events WHERE ip_hash = _ip_hash AND created_at > cutoff) >= 10 THEN RETURN false; END IF;
 DELETE FROM public.public_submission_events WHERE created_at <= cutoff;
 INSERT INTO public.public_submission_events(email_hash, ip_hash) VALUES (_email_hash, _ip_hash);
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION private.claim_public_submission(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.claim_public_submission(text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.claim_public_submission(_email_hash text, _ip_hash text) RETURNS boolean LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$ SELECT private.claim_public_submission(_email_hash, _ip_hash) $$;
REVOKE ALL ON FUNCTION public.claim_public_submission(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_public_submission(text,text) TO service_role;