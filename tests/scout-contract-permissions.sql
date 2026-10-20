-- Read-only checks for scout contract access. Each row should return pass = true.
select 'rls enabled' as check, relrowsecurity as pass from pg_class where oid = 'public.scout_contracts'::regclass
union all
select 'anon has no access', not has_table_privilege('anon','public.scout_contracts','SELECT')
union all
select 'authenticated can read', has_table_privilege('authenticated','public.scout_contracts','SELECT')
union all
select 'anon cannot sign', not has_function_privilege('anon','public.sign_scout_contract(uuid,text)','EXECUTE')
union all
select 'authenticated can sign', has_function_privilege('authenticated','public.sign_scout_contract(uuid,text)','EXECUTE');
