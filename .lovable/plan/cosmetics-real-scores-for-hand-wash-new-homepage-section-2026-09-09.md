# Cosmetics: real scores for hand wash + new homepage section

Two parts: make cosmetics genuinely scoreable in the app, and add a homepage section that shows it, placed directly under the score-bands explanation.

## Verified product

Real product from the beauty database, confirmed to contain BHT:

- Softsoap Liquid Hand Soap Pump (barcode `0074182268008`)
- Real ingredient list: Aqua, Sodium C12-13 Pareth Sulfate, Cocamidopropyl Betaine, Sodium Chloride, Propylene Glycol, Fragrance, Cocamide MEA, Sodium Salicylate, Sodium Benzoate, Citric Acid, Sodium Sulfate, Tetrasodium EDTA, BHT, Polyquaternium-7, PEG-18 Glyceryl Oleate/Cocoate, PEG-7 Glyceryl Cocoate, Poloxamer 124, Ext. Violet 2
- Real front-of-pack photo available from the same source

No numbers or ingredients will be invented; the homepage figures come from running this product through the new scoring path.

## Part 1 — Cosmetic scoring

Today the score is built from nutrition, which does not exist for a hand wash. So cosmetics get their own path:

- A cosmetic ingredient reference covering the risk families that actually appear on wash labels: BHT and similar antioxidants, preservatives (phenoxyethanol, sodium benzoate, isothiazolinones, formaldehyde releasers, parabens), chelators (EDTA), surfactants (sulfates, cocamidopropyl betaine, cocamide MEA), "fragrance/parfum", PEG compounds, silicones, colourants, and antibacterials (triclosan, triclocarban).
- Each entry carries a risk level (no risk, low, moderate, high), what it does, and a plain-language reason, in the same shape already used for food ingredients.
- Score starts at 100 and comes down by weighted deductions per risk level, weighted more heavily for ingredients listed near the front of the label. Deductions are bounded so one flagged ingredient cannot alone force a bottom score.
- Same four bands as food: Excellent 75–100, Good 50–74, Poor 25–49, Bad 0–24. Anything with a high-risk ingredient cannot land above Poor.
- Products are routed to this path when they come from the beauty source or their category is a personal-care one; food scoring is untouched.
- Unknown ingredients count as unrated rather than safe, and confidence drops when much of the label is unrecognised.

The product page for a cosmetic shows: photo, short name, brand, score with band colour, then a single "Ingredients" list — one row per ingredient with a coloured dot, its risk wording, and a tap-to-expand explanation. Nutrition-only panels (per 100 g, diet context) are hidden for cosmetics.

## Part 2 — Homepage section

New section inserted immediately after the score-bands/score explanation block and before the categories section:

- A phone frame in the existing house style showing the Softsoap hand wash: photo, name, brand, its real score and band with the matching colour dot, then the ingredient list with coloured risk dots exactly like the shared reference.
- Short heading and one line of copy making the point that it is not just food — everyday washes and cosmetics get the same treatment.
- Motion consistent with the other phone demos, with a reduced-motion fallback.

## Technical notes

- New: `src/services/score/cosmeticIngredients.ts` (INCI risk reference), `src/services/score/cosmeticScore.ts` (deterministic scorer reusing `SCORE_BANDS` from `thresholds.ts`), `src/components/nura/cosmetic-ingredients.tsx` (ingredient rows), `src/components/nura/cosmetics-section.tsx` + `cosmetic-phone-demo.tsx` (homepage).
- Changed: `src/routes/product.$barcode.tsx` branches to the cosmetic view; `src/routes/index.tsx` renders the new section after `ScoreDemo`; scan history/recent scans reuse the same score so cosmetic entries show correct dots.
- The product image is uploaded as a CDN asset pointer under `src/assets/`.
- Verify by running the barcode through the real lookup + new scorer, then typecheck, build, and a homepage/product-page browser check.
