# Navigation rename + step wizard visuals

## 1. Delete the About page, rename "Story" to "Our Story" on the footer, it says samily still just change there.

- Delete `src/routes/about.tsx` and every link to it:
  - Footer: remove the "About" link; rename the "Family" link to "Our Story".
  - Header: rename the "Story" link to "Our Story" (still goes to /family).
  - `methodology.tsx` and `contact.tsx`: remove the "About Sláinte" entry from their related-links blocks.
  - Sitemap: remove `/about`.
- Keep the old /about URL working: replace the route with a permanent redirect to `/family` so published links don't 404.

## 2. How to use — real screen images beside each step

Each step in the wizard gets a small phone screen showing the real Sláinte app at that moment, sitting to the right of the step text (stacked below on mobile), like your screenshot:

- Step 1 (Open the scanner) — the camera screen with the rounded scan frame and scan line.
- Step 2 (Point at the barcode) — a barcode held inside the frame.
- Step 3 (Read your score) — the score screen with a real score and band.
- Step 4 (Check what's inside) — the "What's inside" list with coloured risk dots.

The screens are recreated in code as small phone mockups (same treatment as the phones on the Story page) — crisp, on-brand, no screenshot images embedded. No float animation.

## Technical details

- `src/routes/about.tsx` becomes a route whose `beforeLoad` calls `redirect({ to: "/family", replace: true })`.
- New `image` field on each step in `src/components/nura/step-wizard.tsx`; the active step panel becomes a two-column grid on desktop (text left, phone right), single column on mobile.
- Mini phone screens built in `step-wizard.tsx` reusing the existing phone mockup/frame styling and the same band colour tokens as elsewhere.
- Scores shown on step 3/4 screens use real band colours; no fabricated product claims (generic mock product, no brand).
- `/family` already titles itself "Our Story — why Sláinte exists"; no other content changes.