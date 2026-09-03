# Nutrition panel: Negatives and Positives list

Replace the "Nutrition per 100 g" card grid on the product page with a single
two-group list, in the same visual language as the Ingredients section.

## What changes on screen

Two groups on the product result page:

**Negatives** — worst first (red, then orange, then neutral)
**Positives** — strongest first (dark green, then lighter green)

Each row:

```text
[icon]  Salt                                  1.4 g   ●
        Salt is on the high side
```

- small category icon on the left
- nutrient name in bold
- one-line grey verdict underneath
- raw value on the right (existing rounding: kcal whole, others 2 dp)
- coloured status dot at the far edge — the same `bg-risk-high` /
  `bg-risk-moderate` / `bg-risk-low` / `bg-risk-free` tokens the Ingredients
  dots already use

The additive count folds in as one row inside Negatives, e.g.
"Additives — contains additives to avoid — 6 — red dot", using the concern
levels already computed for the additive list. The separate boxed additive
summary above the nutrition section is removed from that position; the detailed
per-additive Ingredients/Additives breakdown lower on the page stays as is.

Nutrients with no value from the source are simply not listed, exactly as today.

## Where the verdicts and colours come from

No new numbers are introduced.

- Sugars, salt and fibre verdict lines reuse the wording and cutoffs already in
  `NUTRIENT_CUTOFFS` and `buildReasons` ("Salt is on the high side",
  "Low in sugars", "Good source of fibre").
- Energy, saturated fat and protein have no standalone cutoff today. Their
  colour and side (negative vs positive) come from the Nutri-Score component
  points already calculated in `nutriScore2023` and returned on
  `result.nutrition.components` — that is the same maths the score card is
  built on, not a new threshold table.
- Additive row colour and wording come from the existing additive concern
  levels (`high` / `moderate` / `low` / `none`).

If you would rather every nutrient line read from a single explicit cutoff
table instead of the Nutri-Score points, that is a scoring-config change and
should be a separate task.

## Technical notes

- New pure helper `src/services/score/nutrientPanel.ts`: takes the existing
  `SláinteScoreResult` plus `Product`, returns
  `{ negatives: PanelRow[]; positives: PanelRow[] }` where a row is
  `{ key, label, icon, value, unit, verdict, concern }`. All values derived
  from existing fields — no fetching, no new constants.
- New component `src/components/nura/nutrient-panel.tsx` renders the two
  groups; the dot styling is factored out so it matches
  `ingredient-breakdown.tsx` exactly.
- `src/routes/product.$barcode.tsx`: delete the local `Nutrition` component and
  its card grid, render `<NutrientPanel …>` in its place, and move the
  `AdditiveBreakdown` usage so the additive summary is no longer a separate box
  above the nutrition block.
- Scoring files (`foodScore.ts`, `thresholds.ts`, `additives.ts`) are read-only
  in this task.
- Icons come from the existing `lucide-react` set.
