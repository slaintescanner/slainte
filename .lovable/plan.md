# Per 100 g / Per serving toggle on What's inside

Add a small two-option switch at the top of the "What's inside" card on food product pages so people can flip the nutrition numbers between **per 100 g** and **per serving**, using the serving size printed on the pack.

## What you'll see

- Two small pill buttons at the top right of the "What's inside" card: **Per 100 g** (default) and **Per serving**.
- Tapping **Per serving** swaps every number in both columns (Calories, Sugars, Saturated fat, Salt, Fibre, Protein) to what one serving actually delivers, e.g. "82 kcal per serving (30 g)".
- The heading subtitle changes from "(per 100 g)" to "(per serving of X)".
- The additive row, the coloured dots and the verdict wording stay exactly as they are (concern levels don't change with portion size).
- The switch only appears when the pack states a usable serving size; otherwise the card looks exactly as it does today.
- Cosmetic and household pages are untouched (they have no nutrition panel).

## Technical approach

- `src/services/score/nutrientPanel.ts`: add `buildServingPanel(product, servingSize)` that reuses `parseServingGrams` and rebuilds the same rows with values scaled by servingGrams/100 (rounded the same way), verdicts and concerns unchanged.
- `src/components/nura/product-score-view.tsx`: build both panels when a serving size exists, hold the selected mode in state, pass the active panel into `WhatsInside`.
- `src/components/nura/whats-inside.tsx`: accept an optional `serving?: { label: string; mode; onChange }` prop; render the two pill buttons in the header row and swap the subtitle text.
- `src/routes/product.$barcode.tsx`: already passes `servingSize` through; no route change needed beyond the existing prop.
- Verify on a product with a serving size (e.g. barcode 4069365421314, "1 portion (30 g)") and one without (Nutella) to confirm the switch shows/hides correctly and numbers are right.
