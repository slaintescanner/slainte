# Band dots in "One scan. One score."

## What
Replace the four icon chips (leaf, thumbs-up, warning, cross) beside the score bands on the homepage with solid coloured dots, sized noticeably (not tiny) so each band reads by colour first — matching how the product page and scan history show score dots.

## How
- `src/components/nura/steps.tsx`: drop `bandIcons`/`bandIconTones` and the Lucide icon imports used only for bands.
- Pull each band's real colour from `SCORE_BANDS` in `src/services/score/thresholds.ts` (it already exposes `fill`: `bg-risk-free`, `bg-risk-low`, `bg-risk-moderate`, `bg-risk-high`) so the dots match the colours used everywhere else in the app.
- Render a solid dot (roughly 20–24px, subtle soft ring around it) in place of the icon chip; the range text and band label stay exactly as they are.
- Step cards (barcode / gauge / lightbulb) and everything else in the section are untouched.

## Verify
Typecheck, then a Playwright screenshot of the section to confirm the four dots show in green → yellow → orange → red at a decent size.
