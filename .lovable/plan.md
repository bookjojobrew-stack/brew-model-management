# Restore Jamie's login and add password reset

## What the backend shows

Jamie's account (`jahblesskofi6@gmail.com`, the only model account linked to a profile) is healthy: email confirmed, not banned, not deleted, password set, one identity. Every failed attempt today logged `400 invalid_credentials` from a single Ghana IP between 11:25 and 11:28 — that is a wrong email/password pair, not a disabled or locked account. Last successful sign-in was yesterday 19:03.

So the password in use no longer matches. Nothing in the app or database broke.

## What will change

**1. Reset Jamie's password now**
- Set a fresh temporary password on `jahblesskofi6@gmail.com` and show it once in chat so Jamie can sign in immediately and change it.

**2. Self-service password reset**
- Add a "Forgot password?" link on `/auth` that emails a reset link.
- Add a public `/reset-password` page where the user sets a new password.
- Use the existing branded recovery email template.

**3. Change password from the dashboard**
- Add a small "Change password" form on the model dashboard so models can rotate their own password without email.

## Technical notes

- Temporary password set server-side with the Auth Admin API; never stored in code.
- `resetPasswordForEmail(email, { redirectTo: origin + '/reset-password' })`; the reset page handles the recovery session and calls `updateUser({ password })` without `current_password`.
- `/reset-password` stays a public top-level route, outside `_authenticated`.
- Dashboard change-password sends `current_password` alongside the new one, as required for signed-in changes.
