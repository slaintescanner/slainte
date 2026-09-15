# Story page — expand BHT and Parfum on the Elvive phone

## What changes

On the Story page ("The Problem" section), the L'Oréal Elvive Extraordinary Oil phone keeps its four ingredient rows, but the **BHT** and **Parfum** rows are expanded by default, showing underneath each one the same explanation the app displays when a row expands on a product page — verbatim from the app's own ingredient data, nothing invented:

- **BHT** — "Keeps the oils in the formula from going off. In animal studies, high doses interfered with hormones, the thyroid and reproduction, so it's treated as a suspected hormone disruptor and the EU is still reviewing it for cosmetics. Effects in people aren't proven, and gentler alternatives exist."
- **Parfum** — "One word that can stand for dozens of undeclared scent chemicals, including known allergens — the label doesn't have to say which. Undeclared fragrance is one of the most common causes of cosmetic rashes and skin allergy."

The Clean & Clear phone beside it stays exactly as it is (rows collapsed).

## How

- `src/components/nura/story-phone.tsx` — `StoryCosmeticPhone` rows gain an optional `detail` string. When present, the row renders the detail text under the role line, small, muted, aligned with the name. Row height is otherwise unchanged; the phone layout still fits.
- `src/routes/family.tsx` — add the two `detail` strings (copied verbatim from `src/services/score/cosmeticIngredients.ts`, the app's real ingredient data) to the Elvive phone's BHT and Parfum rows only.

No scoring, database, or other page changes. Build check afterwards.
