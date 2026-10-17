-- Read-only regression checks; every row must return passed = true.
SELECT 'authenticated can create castings' AS rule,
  has_table_privilege('authenticated', 'public.castings', 'INSERT') AS passed
UNION ALL
SELECT 'authenticated can publish castings',
  has_table_privilege('authenticated', 'public.castings', 'UPDATE')
UNION ALL
SELECT 'authenticated can delete castings',
  has_table_privilege('authenticated', 'public.castings', 'DELETE')
UNION ALL
SELECT 'administrators and staff can manage castings', EXISTS (
  SELECT 1 FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'castings'
    AND policyname = 'admins manage castings' AND cmd = 'ALL'
    AND roles = ARRAY['authenticated']::name[]
    AND qual = '(has_role(auth.uid(), ''admin''::app_role) OR has_role(auth.uid(), ''staff''::app_role))'
    AND with_check = qual
)
UNION ALL
SELECT 'casting row-level security remains enabled', relrowsecurity
FROM pg_class WHERE oid = 'public.castings'::regclass
UNION ALL
SELECT 'visitors cannot create, publish or delete castings',
  NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'castings'
      AND cmd IN ('ALL', 'INSERT', 'UPDATE', 'DELETE')
      AND roles && ARRAY['anon', 'public']::name[]
  )
UNION ALL
SELECT 'public casting reads remain published-only', EXISTS (
  SELECT 1 FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'castings'
    AND policyname = 'public read published castings' AND cmd = 'SELECT'
    AND qual = '(published = true)'
);