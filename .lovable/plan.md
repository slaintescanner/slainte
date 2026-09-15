# Story page — expand BHT and Parfum on the Elvive phone

## What changes

On the Story page ("The Problem" section), the L'Oréal Elvive Extraordinary Oil phone keeps its four ingredient rows, but the **BHT** and **Parfum** rows are expanded by default, showing underneath each one the same explanation the app displays when a row expands on a product page — verbatim from the app's own ingredient data, nothing invented:

- **BHT** — "A synthetic antioxidant flagged as a suspected endocrine disruptor and reviewed by the EU for its safety in cosmetics. There are gentler alternatives, so its presence pulls the score down."
- **Parfum** — "\"Fragrance\" can hide dozens of undeclared components, including known allergens. There is no way to tell from the label what is actually in it."

The Clean & Clear phone beside it stays exactly as it is (rows collapsed).

## How

- `src/components/nura/story-phone.tsx` — `StoryCosmeticPhone` rows gain an optional `detail` string. When present, the row renders the detail text under the role line, small, muted, aligned with the name. Row height is otherwise unchanged; the phone layout still fits.
- `src/routes/family.tsx` — add the two `detail` strings (copied verbatim from `src/services/score/cosmeticIngredients.ts`, the app's real ingredient data) to the Elvive phone's BHT and Parfum rows only.

No scoring, database, or other page changes. Build check afterwards.
