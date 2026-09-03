# Homepage "Scan your first product" CTA goes to dashboard

## Goal

The homepage "Scan your first product" button should not open the camera immediately. For signed-in users it should land on the dashboard, where they can choose to scan. For signed-out users, the dashboard is protected, so they will be redirected to `/auth` and then return to the dashboard after signing in.

## What changes

1. Change the `Link` destination in `src/components/nura/hero.tsx` from `/scan` to `/dashboard`.
2. Change the same CTA in `src/components/nura/final-cta.tsx` from `/scan` to `/dashboard` (if it still uses the old destination).
3. Keep the button text as "Scan your first product" unless the user decides otherwise during review.

## Out of scope

- No changes to the `/scan` route or camera auto-start behaviour; the scanner still opens the camera when the user chooses to scan from the dashboard.
- No changes to the post-login redirect (already `/dashboard`).
- No changes to the sign-in gate on `/scan`.

## Verification

- Build passes.
- Clicking the homepage CTA as a signed-in user lands on `/dashboard`.
- Clicking the CTA as a signed-out user lands on `/auth` and then returns to `/dashboard` after signing in.
