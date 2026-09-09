# Replace Muscle Milk with a genuinely bad UK/Irish protein drink in the first phone

The first phone demo currently ends with Muscle Milk Protein Shake (46, Poor/amber). The user wants the first screen to land **red (Bad, 0–24)** with a recognisable Irish/UK protein milk instead.

## Why the obvious names won't work

UFIT, Grenade Carb Killa, For Goodness Shakes, Arla Protein are all low-sugar shakes; under our deterministic scoring they land Good or better. To get an honest red we need a protein milk with real sugar and additives.

## Candidate barcodes to verify through the real pipeline (Open Food Facts lookup + our scoring)

1. Mars High Protein Drink (chocolate) — candy-bar branded, sugar + carrageenan, sold in IE/UK
2. Snickers HiProtein Drink — same family
3. Bounty / Milky Way protein drinks — same family
4. For Goodness Shakes Chocolate 475 ml — contains sugar (fallback, likely Poor)
5. SuperValu / Tesco own-brand protein milk (fallback)

## Changes

1. Run each candidate barcode through the project's real product lookup + scoring and record score, band, additives, and product image. No fabricated values.
2. Pick the worst-scoring *recognisable* candidate. If it lands Bad (red), it replaces Muscle Milk in `src/components/nura/hero-phone-demo.tsx` (score screen + additives screen) and its image replaces `muscle-milk.jpg` in the assets.
3. If **no** recognisable candidate genuinely scores red, stop and report the best honest result (e.g. Mars at ~30, Poor) rather than shipping a fake number — user decides whether Poor/amber is acceptable.

## Verify

- Typecheck/build green.
- Playwright screenshot of the homepage hero phone showing the new product on the red score screen and the additives screen.
