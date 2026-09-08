# Plan: Switch Brew Model Management to an external Supabase project with cookie-based SSR auth

## Goal
Move the app off the managed Lovable Cloud backend (`rpjmtwtmzibxxqlxujbf`) onto your own external Supabase project (`ldkvwioguvjjldectioq`), which is currently empty, and refactor auth from `localStorage` sessions (`ssr: false`) to `@supabase/ssr` cookie-based sessions so protected routes can render on the server.

## Important context / constraints (read before approving)
- The `SUPABASE_*` and `VITE_SUPABASE_*` env vars are injected by the Lovable Cloud integration bound to the old project. I cannot repoint them by editing `.env` (auto-generated, overwritten, and the `SUPABASE_` prefix cannot be written by `set_secret`). The supported path is: you connect your external project in Project Settings, then I run `supabase--rebind_secrets` to bind its URL, publishable key, and service-role key. The publishable key you pasted will be injected automatically by that rebind; it does not need to be hardcoded.
- Several auth files are integration-managed and the guidance says not to edit them: `src/integrations/supabase/client.ts`, `previewAuthStorage.ts`, `auth-middleware.ts`, `auth-attacher.ts`, and `_authenticated/route.tsx`. To honor that while still doing cookie SSR, I will add NEW side-by-side modules and repoint imports, leaving the managed files inert. If Lovable still regenerates them after going external, our cookie path is unaffected. (Risk noted below.)
- Auth user passwords are not exportable (Supabase never exposes password hashes). The 10 existing auth users will be recreated on the new project; each will get a password-reset / invite so they set a fresh password. Existing model/admin logins will not carry their old passwords.
- Email delivery and the custom domain (brewmodels.com) email config are tied to the managed project. They must be re-pointed to the external project's auth/email settings separately.
- During the switch the preview will point at an empty external project and the app will error until schema + data are applied. This is expected and transient.

## Phase 0 — Manual step (you)
1. In Project Settings, disconnect the managed Supabase backend and connect your external project (`ldkvwioguvjjldectioq`) via the Supabase authorization.
2. Confirm with me once connected; I then run `supabase--rebind_secrets` so URL / publishable key / service role bind to the external project. All `supabase` tooling then targets the external project.

## Phase 1 — Recreate schema on the new project
- Consolidate the 22 existing migration files into a single idempotent schema SQL (tables, enums, indexes, triggers, `has_role` security-definer function, RLS policies, and `GRANT`s per public-schema rules).
- Apply it to the external project via `supabase--run_sql`.
- Recreate storage buckets and policies: `submissions` (private, signed uploads), `model-images` (public read, 25MB limit, admin-managed mutations).
- Recreate auth config: disable public anon sign-ups, keep email-confirmation-off unless you want it on, re-add Google OAuth via `supabase--configure_social_auth` (you must re-add Google OAuth credentials for the new project), and set the site URL / redirect URLs.

## Phase 2 — Migrate data (small dataset)
Export from old project and import to new, in dependency order:
1. `site_settings` (3)
2. `profiles` (10), `user_roles` (1, admin)
3. `models` (9) and `model_images` (30) with ordering
4. `model_payout_details` (4), `applications` (7), `account_requests` (9)
5. `jobs` (1), `payments` (1), `messages` (5), `contact_messages` (2)
6. `auth.users` (10): recreate via Auth Admin API; send password-reset emails. Map old user IDs to new IDs for foreign-key re-linking of `profiles`, `user_roles`, `models.user_id`, and `model_payout_details`.
7. Storage objects: download photo files from old buckets and re-upload to new buckets, preserving paths referenced by `model_images`/`applications`.

## Phase 3 — Cookie-based SSR auth refactor (using @supabase/ssr)
New, non-auto-gen modules (do not edit managed files):
- `src/integrations/supabase/ssr-client.ts` — `createBrowserClient(url, key)` with cookie storage for the browser.
- `src/integrations/supabase/ssr-server.ts` — server helpers to build a Supabase client from request cookies and to set auth cookies on the response.
- `src/integrations/supabase/require-auth.ts` — replacement middleware for `requireSupabaseAuth` that reads the session from cookies instead of a bearer header; exposes `context.supabase`, `userId`, `claims`.
- Update `src/start.ts` to register the cookie-based middleware (drop reliance on `attachSupabaseAuth` bearer injection, or keep it as a no-op fallback).
- Repoint all `@/integrations/supabase/client` imports in components/hooks to the new browser client; repoint server-fn `requireSupabaseAuth` imports to `require-auth`.
- Auth route (`src/routes/auth.tsx`) and reset route: update `signInWithPassword` / `resetPasswordForEmail` / `getSession` calls to use the cookie browser client.
- Enable SSR on the protected subtree by converting the pathless layout to `ssr: true` with a `beforeLoad` that calls the server cookie client `getUser()` and redirects to `/auth`. If the managed `_authenticated/route.tsx` cannot be safely rewritten, create the cookie gate in a new layout module and move child routes under it.

## Phase 4 — Verify
- Build (`build:dev`) passes with no `client.server` import-graph leaks.
- Public pages load, model directory + profiles render from new DB.
- Sign-in / sign-out / forgot-password flows work end to end against the external project.
- Protected dashboard + admin render; data is isolated per auth user (spot-check a model vs admin).
- Storage uploads (application photos, gallery images) work on the new buckets with signed URLs.

## Risks / decisions
- If Lovable still regenerates the managed auth files after going external, the cookie SSR refactor could need reconciliation. Mitigated by using new modules.
- Auth users keep their email but not their old password (reset required).
- Google OAuth and transactional email must be reconfigured on the external project; otherwise sign-in/emails break until done.
- This is a large change; the preview will be broken between connecting the empty external project and completing Phase 1-2.
