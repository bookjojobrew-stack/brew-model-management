-- 1) Applications: tie ownership to a verified identity, validate inserted data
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

-- 2) Submissions bucket: stop trusting client-chosen UUID folders for anonymous uploads.
-- Anonymous uploads now go through server-issued signed upload URLs (service role).
drop policy if exists "anon upload submissions to random folder" on storage.objects;

-- 3) Let authenticated uploaders manage the files they own
create policy "uploaders update own submissions"
on storage.objects for update to authenticated
using (bucket_id = 'submissions' and owner = auth.uid() and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'submissions' and owner = auth.uid() and (storage.foldername(name))[1] = auth.uid()::text);

create policy "uploaders delete own submissions"
on storage.objects for delete to authenticated
using (bucket_id = 'submissions' and owner = auth.uid() and (storage.foldername(name))[1] = auth.uid()::text);