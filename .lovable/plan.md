# Hero Video Background — Plan

## Goal
Replace the homepage hero's full-screen static image with a clean, luxury video background that auto-plays muted and looping. Reduce the hero height to roughly half-to-60% of the viewport and keep a subtle dark overlay so the headline stays legible.

## Changes

### 1. Generate a hero video asset
- Use `videogen--generate_video` to produce a short (~10s) editorial fashion clip — models in motion / couture on a minimal set, monochrome, cinematic. This serves as the stock placeholder the user requested.
- Save to `src/assets/hero.mp4`, then externalize it to Lovable Assets via `lovable-assets create` and write the resulting `.asset.json` pointer.
- Keep the existing `/models/hero.jpg` as the `<video>` poster image (fallback while loading / on unsupported devices).

### 2. Update the hero section in `src/routes/index.tsx`
- Change the hero height from `min-h-[100svh]` to `min-h-[55svh]` (≈half-to-60% of the screen).
- Replace the `<img>` background with a `<video>` element:
  - `autoPlay muted loop playsInline preload="metadata"`
  - `poster="/models/hero.jpg"`
  - `className="absolute inset-0 h-full w-full object-cover"`
- Keep the dark overlay but tune it for legibility: a subtle `bg-ink/40` gradient overlay (slightly stronger toward the bottom where the headline sits). Currently it's `bg-ink/30`; adjust to a bottom-weighted gradient so text reads cleanly over motion.
- Keep the existing headline, eyebrow, copy, and CTA buttons. No text copy changes.
- Ensure the inner content container still aligns to the bottom of the shorter hero (keep `flex min-h-[55svh] ... flex-col justify-end`).
- Update the `alt`-equivalent: add an `aria-label`/decorative `aria-hidden` on the video since it is decorative; the headline conveys meaning.

### 3. SEO / head
- No meaningful change needed to `head()`. The hero image is local, not an absolute https URL, so no og:image update is required.

## Verification
- `bunx tsgo --noEmit` passes.
- Build logs (`/tmp/observability/build-errors.log`) show OK.
- Playwright check: hero renders at ~55vh, video plays (no controls), overlay present, headline legible on mobile + desktop viewports.

## Out of scope
- No other sections, no copy changes, no backend/data changes.
