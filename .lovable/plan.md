# Simplify the score breakdown numbers

## Problem
The "How the score is built" section shows too many numbers at once:

- Each bar has a 0-100 value (Nutrition 26, Ingredients 100, Quality 48)
- Below that, the same three parts are repeated as points (18 of 70, 20 of 20, 5 of 10)
- Plus the big score number at the top

So the same three ingredients of the score appear twice, in two different scales. Confusing.

## Fix: one number per part, one scale

In `src/components/nura/score-card.tsx`:

1. **Keep the big score** (42 / 100) at the top. This is the only headline number.
2. **Simplify each pillar to one line**: label, colored bar, and points out of its weight, for example:

```text
Nutrition                    18 / 70
[██████░░░░░░░░░░░░░░░░░░]
Ingredients and additives    20 / 20
[████████████████████████]
Processing and quality        5 / 10
[██████████░░░░░░░░░░]
```

   - The bar fills proportionally to points earned (18/70 = 26% width), colored by how good that part is (green full, red empty).
   - The "of X points" denominator makes the 70/20/10 weighting visible without a separate "%" label.
   - Remove the standalone 0-100 numbers (26, 100, 48) entirely.
3. **Remove the duplicated bullet list** under the bars (it repeats exactly the same points).
4. Keep the small note about the nutrient profile grade and the confidence checks as they are.

## Also align the additive panel

`src/components/nura/additive-breakdown.tsx` shows deductions like "-32" per additive plus a total. Keep the per-additive dots and names, but:

- Show the additive part as "20 of 20 points" to match the pillar wording above (instead of "X / 100" style total).
- Keep the per-additive deduction chip small and secondary.

## Result
Each part of the score is shown once, in points that visibly add up: 18 + 20 + 5 = 43 (rounding shown as the headline score). No duplicated scales, no em dashes, no behavior or scoring logic changes.

## Technical notes
- Files touched: `src/components/nura/score-card.tsx`, `src/components/nura/additive-breakdown.tsx`.
- Purely presentational; `NuraScoreResult` data and scoring engine unchanged.
- Verify with a Playwright pass on a product page (e.g. Nutella barcode 3017620422003) at mobile viewport.
