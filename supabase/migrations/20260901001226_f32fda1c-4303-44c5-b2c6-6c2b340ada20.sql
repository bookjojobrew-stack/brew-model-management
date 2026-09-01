alter table public.applications alter column user_id set default auth.uid();

drop policy if exists "applicants read own applications" on public.applications;
create policy "applicants read own applications"
on public.applications for select to authenticated
using (user_id is not null and user_id = auth.uid());