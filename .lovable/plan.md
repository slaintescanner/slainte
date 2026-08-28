# Scanned item: back to dashboard flow

## Problem
On the scanned item page (`/product/$barcode`), the only top-level back link reads "Scan another" and routes to `/scan`, dropping the user straight back into the camera. After reviewing a product, the natural next step is to return to the dashboard (scan history), not to immediately start another scan.

## Change
Update the primary back link in `src/routes/product.$barcode.tsx`:

1. **Top back link** (currently "Scan another" → `/scan`): change to "Back to dashboard" → `/dashboard`.
2. **Add a secondary "Scan another" link** at the bottom of the product article (after the source line) so users who do want to scan again can do so in one tap, without it being the default action.
3. Leave the error and not-found states as they are ("Scan again" → `/scan`), since those are recovery flows where re-scanning is the right next step.
4. Leave the manual "Add product" fallback button ("Scan something else" → `/scan`) as is, since that is also a recovery flow.

## Files
- `src/routes/product.$barcode.tsx` — update the `Shell` back link and add a bottom-of-article scan link.

## Verification
- Open a scanned product and confirm the top link reads "Back to dashboard" and routes to `/dashboard`.
- Confirm a "Scan another" link appears at the bottom of the product article and routes to `/scan`.
- Confirm error / not-found states still route to `/scan`.
