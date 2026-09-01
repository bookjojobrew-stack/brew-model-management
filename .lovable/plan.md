# Forgot password reset flow

Let models and staff reset their own password by email, instead of the agency setting temporary passwords manually.

## What the user sees

1. On the login page, a "Forgot password?" link under the sign-in form.
2. Tapping it switches the form to a single email field ("Send reset link"). Submitting always shows the same neutral confirmation ("If that email is registered, a reset link is on its way") so the page never reveals which emails exist.
3. The email contains a link back to a new `/reset-password` page.
4. That page asks for a new password plus confirmation (minimum 8 characters, must match), saves it, and then sends the user to their dashboard signed in.
5. Bad or expired links show a clear message with a button to request a new one.

## Technical notes

- Add `/reset-password` as a public route (no auth gate, `robots: noindex`, own `head()` metadata).
- Reset request: `supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" })`.
- Reset page: wait for the recovery session (`onAuthStateChange` `PASSWORD_RECOVERY` / `getSession`), then `supabase.auth.updateUser({ password })` with no `current_password` (recovery sessions are exempt). On success, route by role using the same admin/model check as the login page.
- Guard the existing auto-redirect in `src/routes/auth.tsx`: it currently routes any detected session straight to the dashboard, which would swallow a recovery link if it ever lands on `/auth`. Skip that auto-route when the URL carries `type=recovery`, and send such visits to `/reset-password`.
- Exclude `/reset-password` from the public site header/footer chrome in `__root.tsx`, matching `/auth`.
- Reset emails use the existing auth email templates, so no new email plumbing is needed.

## Verification

- Trigger a reset for a test account, follow the link, set a new password, confirm sign-in with the new password works and the old one fails.
