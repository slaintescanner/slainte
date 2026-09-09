# Remove "A score you can trust" section

The homepage section with the three cards (No paid scores, No sponsored rankings, Clear methodology) is removed.

## Changes

1. `src/routes/index.tsx` — remove the `<Trust />` line and its import.
2. Delete `src/components/nura/trust.tsx` (only used by the homepage).

No other pages or components reference this section.
