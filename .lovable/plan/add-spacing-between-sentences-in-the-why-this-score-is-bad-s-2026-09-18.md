# Add spacing between sentences in the "Why this score is bad" section

## What changes

In `src/components/nura/why-this-score.tsx`, the reason lines currently sit tightly together (`space-y-1`). Change the list to a roomier spacing (`space-y-3`) so each reason line gets clear space after the previous one. No copy, colours or layout elsewhere are touched.

## Verification

- Load a product page with a Poor/Bad score (e.g. Tayto 21 or Nutella 26) and confirm the reason lines are visually separated.
