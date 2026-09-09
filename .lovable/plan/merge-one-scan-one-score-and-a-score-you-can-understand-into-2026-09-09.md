# Merge "One scan. One score." and "A score you can understand." into one section

## Goal
Combine the Steps section and the ScoreScale section into a single section on the homepage, positioned where "One scan. One score." currently sits.

## What will change
- `src/components/nura/steps.tsx`
  - Add the score scale content (Excellent 75–100, Good 50–74, Poor 25–49, Bad 0–24 bars from `score-scale.tsx`) below the three steps, inside the same section.
  - Keep the existing "One scan. One score." heading as the section title.
- `src/components/nura/score-scale.tsx`
  - Remove this component and delete the file (its content moves into `steps.tsx`).
- `src/routes/index.tsx`
  - Remove the `<ScoreScale />` usage and import so the merged section appears once, in the Steps position.

## Out of scope
- No changes to scores, band names, or cutoffs.
- No changes to any other homepage sections.
