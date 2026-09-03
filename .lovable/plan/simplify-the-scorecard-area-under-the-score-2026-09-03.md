# Simplify the ScoreCard area under the score

## Goal
Strip everything below the big score number in `ScoreCard` except the two small headline lines: the band name (e.g. "Poor") and the verdict (e.g. "Best kept occasional").

## What will change
- `src/components/nura/score-card.tsx`
  - Remove the critical-flag alert box (`result.criticalFlag`).
  - Remove the bullet list of `result.reasons`.
  - Keep the band label and verdict lines as they are.
  - Keep the score number and "Sláinte Score" heading intact.

## Out of scope
- No changes to scoring logic, thresholds, or band names.
- No changes to any other product-page sections (nutrition panel, ingredients, additives, etc.).
