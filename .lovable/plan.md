# Keep one character: broccoli in the gap under 91/100

## What changes

- Remove the apple, carrot and water-bottle characters from the homepage entirely.
- Keep exactly one character: the broccoli with its speech bubble and dashed line.
- Place it in the empty space you circled — directly under the "91 / 100 Sláinte recommendation" card, pointing down into "Better choices, made simple." so it visually bridges the two sections.
- Make it visible on phones too (it is currently hidden on small screens, which is why that space looks empty).

## Where

- `src/components/nura/score-demo.tsx` — the broccoli sits at the bottom of this section, overlapping into the next one, with bubble text "Better picks below" and the dashed connector pointing down.
- `src/components/nura/steps.tsx` — remove apple.
- `src/components/nura/categories.tsx` — remove carrot.
- `src/components/nura/final-cta.tsx` — remove bottle.
- `src/components/nura/ai-section.tsx` — remove its broccoli (duplicate).
- `src/components/nura/comparison.tsx` — remove its broccoli (duplicate, sits below the circled spot).
- `src/components/nura/mascot.tsx` — keep only the broccoli character; drop the unused image imports.

## Technical notes

- Broccoli block becomes visible at all breakpoints with a slightly smaller size on mobile, negative bottom margin so the dashed line crosses the section boundary, and `z-10` so it renders above the next section's background.
- Unused mascot asset pointer JSON files stay in `src/assets` but are no longer imported.
- No scoring, copy, or layout logic changes elsewhere.
