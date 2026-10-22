SELECT 'counter table private' AS check_name,
 NOT has_table_privilege('anon','public.public_submission_events','SELECT')
 AND NOT has_table_privilege('authenticated','public.public_submission_events','INSERT') AS passed
UNION ALL
SELECT 'claim server only',
 NOT has_function_privilege('anon','public.claim_public_submission(text,text)','EXECUTE')
 AND NOT has_function_privilege('authenticated','public.claim_public_submission(text,text)','EXECUTE')
 AND has_function_privilege('service_role','public.claim_public_submission(text,text)','EXECUTE')
UNION ALL
SELECT 'three submissions per email', pg_get_functiondef('private.claim_public_submission(text,text)'::regprocedure) LIKE '%email_hash = _email_hash AND created_at > cutoff) >= 3%'
UNION ALL
SELECT 'ten submissions per IP', pg_get_functiondef('private.claim_public_submission(text,text)'::regprocedure) LIKE '%ip_hash = _ip_hash AND created_at > cutoff) >= 10%'
UNION ALL
SELECT 'rolling hour', pg_get_functiondef('private.claim_public_submission(text,text)'::regprocedure) LIKE '%interval ''1 hour''%';