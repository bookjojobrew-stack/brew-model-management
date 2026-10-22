# Roadmap

- [ ] Review items 1-19: approval, public forms, guardian consent, storage, errors, regression checks and linter
- [ ] Custom submission rate limits: waiting for confirmation of the database-backed tradeoff

- [x] Publish site (requested; brewmodels.com serves 200, portal changes included in second publish)
- [x] Model portal: applications + bookings + messages on /dashboard, linked from /auth; bookings RLS policy added
- [x] Admin applications section already exists on /admin (status, approve/reject, view, reply via per-model inbox)
- [ ] Re-enter real models and photos — BLOCKED: need real model details and photo files from the user; agent cannot sign in (external Supabase, no managed session)
- [ ] User signs in at /admin-login with their admin credentials
- [ ] Delete demo models (AYA, KWESI, NALEDI, ZURI, TEBOGO, ESI) after real models added
- [ ] Confirm applications + bookings appear on model /dashboard once real models re-entered (verify linking: models.user_id, applications.user_id, bookings.model_id)
- [x] Casting calendar: public castings table, admin management, Ghana page listing, model portal visibility
- [x] Application approve/reject: email the applicant + post a message to their portal inbox
- [x] Restore agency contact details (real phones/email in site settings, footer and contact page)
- [x] Remove Agency Login link from the footer (header Login already removed)

- [x] Model portal: models sign in and see own dashboard, bookings, contracts without admin assigning

- [x] Scout dashboard (castings, safe bookings, calendar)
- [x] Google Business Profile for Brew Models Accra with real contact details
- [x] Submit page background photo
- [x] Model contract download (review + sign already existed)
- [x] Scout approval email with portal login link
- [x] Scout contracts: admin sends, scout reviews, signs, downloads
