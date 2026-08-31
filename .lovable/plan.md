# Make the dashboard reachable

The dashboard pages exist and are protected correctly, but the backend currently has zero user accounts, zero role records, and no model profile linked to a login. With nobody able to sign in, `/dashboard` and `/admin` always bounce back to the login screen. There is also no visible way into the login from the header.

## What will change

**1. First admin account**
- Create the account `Brewmodelmanagement@gmail.com` with a temporary password and grant it the admin role.
- The password will be shown to you once in chat so you can change it after first sign-in.

**2. Sign-up for models**
- The `/auth` page gains a Sign in / Create account toggle so models can register themselves (email + password + full name).
- New signups get no role and no model link, so they see a clear "your profile is being set up" message until an admin links them.

**3. Admin links model accounts**
- The admin dashboard gets a "Model accounts" section listing registered users who are not yet linked.
- Admin picks a user and a model profile and links them; the model then sees their own jobs, earnings and payments.
- Admin can also unlink.

**4. Navigation**
- Header shows a small "Login" link when signed out, and "Dashboard" (going to `/admin` for staff, `/dashboard` for models) plus "Sign out" when signed in — on desktop and in the mobile menu.
- Footer keeps its existing link.

## Technical notes

- Migration: a `profiles` read policy so admins can list registered accounts, plus admin-only insert/update on `user_roles` (currently insert/update are denied for everyone, so roles cannot be granted from the app).
- Linking writes `models.user_id`; admin-only via existing `is_admin()` policy.
- Admin account creation and role grant are done server-side with privileged access, not from the browser.
- Email confirmation stays on unless you want instant access; if signups need to work without inbox confirmation, say so and auto-confirm will be enabled.
- Header session state driven by `supabase.auth.getSession()` + the existing root auth listener; sign-out clears the query cache and returns to `/`.
