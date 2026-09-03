# Remove scale arrows, make additives expandable

## What changes

1. **Arrows gone.** The triangle marker above each nutrient scale bar is removed. The four-colour scale and its number labels stay exactly as they are, with the extra top spacing that only existed to make room for the arrow trimmed back.

2. **Additives becomes a dropdown.** When a product has additives, the Additives row in Negatives expands like the nutrient rows. Opening it lists each additive found, with:
   - the additive name (E-number normalised, as already stored)
   - its risk dot in the same colours used everywhere else
   - its attention level (Higher attention / Some attention / Low attention / No attention flags)
   - the plain-language explanation already held for that additive
   - any regulatory note or warning chips already available (EU colour warning, sulphites, etc.)

   When there are no additives, the Positives row stays as it is today: flat, no dropdown.

## Technical notes

- `src/components/nura/nutrient-panel.tsx`: delete the marker `<span>`/svg and `markerPercent`, reduce the scale wrapper padding. Add an optional `additives: IngredientAssessment[]` prop; when the row key is `additives` and the list is non-empty, render the additive list inside `AccordionContent` instead of a `ScaleBar`.
- Reuse the existing per-additive presentation logic from `src/components/nura/additive-breakdown.tsx` (tone colours, `LABEL`, flag chips) by extracting it into a small shared row component so the two stay in sync, rather than duplicating it.
- `src/services/score/nutrientPanel.ts`: mark the additives negative row as expandable (a flag, since it has no numeric scale). No scoring, cutoff, or weighting changes.
- `src/routes/product.$barcode.tsx`: pass `result.additives` into `NutrientPanel`.
- Verify with a build plus a preview check on a product that has additives.
