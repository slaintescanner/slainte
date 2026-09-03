# Hero phone mockup layout

## What we will change
On the homepage hero section, move the phone mockup from its current position below the headline so it sits to the right of the title/copy on desktop, in a compressed/smaller size. On mobile it will remain stacked.

## Implementation
1. Update `src/components/nura/hero.tsx`:
   - Wrap the text block and the phone mockup in a two-column container at `sm:` and above (`grid-cols-2` or `flex` with `items-center`).
   - Keep text left-aligned within its column and vertically centred with the phone.
   - Reduce the phone mockup width on desktop (e.g. `max-w-[220px]` or similar) so it reads as a compressed side element rather than a full-width hero image.
   - Preserve the existing mobile behaviour: text centred, phone full-width below.
   - Keep the `Reveal` animation wrappers and CTA button unchanged.

2. Adjust `src/components/nura/phone-mockup.tsx` if needed:
   - Ensure the mockup scales down cleanly without internal font/icon clipping.
   - No content changes to the score screen.

## Out of scope
- No copy changes.
- No new images or assets.
- No changes to other sections (Steps, ScoreDemo, etc.).
