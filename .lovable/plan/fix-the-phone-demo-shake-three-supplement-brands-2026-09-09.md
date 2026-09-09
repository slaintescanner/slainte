# Fix the phone demo shake + three supplement brands

## 1. Swap the protein shake on the first phone screen

The first phone currently shows the Kinetica chocolate milkshake with data that came from a bad source record (0 g protein, 7.6 g salt per 100 ml), which is why it displays a Poor 34/100. That data is wrong, so the demo teaches the wrong thing.

Plan:

- Look up real protein shakes by barcode through the app's own lookup pipeline and pick one ready-to-drink shake whose nutrition passes the plausibility checks (sensible protein, salt, sugar).
- Score it with the live scoring engine — no hand-typed score.
- Save that product's real photo as an app asset and use it in the phone frame.
- Rewrite the demo's nutrition rows, the score number, the band colour/label and the highlight chips to match the real result exactly (including protein appearing as a positive).
- If no shake returns clean data, fall back to keeping Kinetica but with corrected, plausible values, and say so.

## 2. Supplements section: three different Irish-leaning brands

Replace the three Kinetica items with one product each from three brands, Irish-leaning:

- Kinetica (protein)
- Optimum Nutrition ( creatine )
- Per4m cream of rice

Each entry uses a real barcode, the real product photo, and the score produced by the live engine. If one of those brands has no barcode data available, substitute the next best Irish supplement brand that does and name the swap in the reply.

## Technical notes

- Files touched: `src/components/nura/hero-phone-demo.tsx`, `src/components/nura/categories.tsx`, plus new image assets under `src/assets/`.
- Product data comes from the existing resolver/scoring services (`src/services/products/*`, `src/services/score/*`); no scoring logic changes.
- Nutrient rows follow the existing panel wording rules so the demo matches a real product page.
- Verify with typecheck, build and a browser check of the homepage.