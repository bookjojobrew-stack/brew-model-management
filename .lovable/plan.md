# Delete a model from the admin dashboard

Add a Delete control to each model row in the admin "Model profiles" table that fully removes the model — profile, all their records, and their login account.

## What the user sees

- A red "Delete" action on every row of the model profiles table in /admin.
- Clicking it asks "Delete <name>? This permanently removes their profile, gallery, jobs, payments, messages, calendar, payout details and login account." with Cancel / Delete.
- On confirm, the row disappears, a toast confirms removal, and the model is gone from the public site and can no longer sign in.

## What gets removed

- The model profile row.
- Gallery images (database rows plus the stored image files).
- Jobs, payments, messages, calendar events, payout details.
- Any account request tied to that login.
- Their login account and role assignment.
- Bookings are kept (they are agency enquiry records) but their link to the deleted model is cleared, so booking history stays intact.

## Technical notes

- Migration: change the model-referencing foreign keys (model_images, jobs, payments, messages, model_calendar_events, model_payout_details) to `ON DELETE CASCADE`, and `bookings.model_id` to `ON DELETE SET NULL`, so one delete cleans up cleanly.
- New server function `adminDeleteModel` in `src/lib/admin.functions.ts`:
  - `requireSupabaseAuth` + verify the caller is admin/staff via `is_admin`/role check before anything else.
  - Load the model, collect its `model_images` URLs, remove those objects from the `model-images` storage bucket.
  - Delete the model row (cascades handle children).
  - If `user_id` is set: delete `user_roles` rows, `account_requests` rows, and call `supabaseAdmin.auth.admin.deleteUser` (loaded with `await import('@/integrations/supabase/client.server')` inside the handler). `profiles` is removed by the auth user cascade.
- Admin UI: add the Delete button to the model profiles table in `src/routes/_authenticated/admin.tsx`, using `window.confirm`, calling the server fn via `useServerFn`, then invalidating the route so all sections refresh.
- Guard: refuse to delete a model whose linked account is an admin/staff account.

## Verification

- Create a throwaway model with a gallery image and a job, delete it from admin, then confirm the model, its child rows, and its login are gone and no other model's data changed.
