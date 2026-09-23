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