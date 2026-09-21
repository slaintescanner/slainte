# Layered family photos on Our Story

## What will change

- Keep the existing childhood photo in the Our Story header as the main image.
- Add the two new family photos above and around it as a loose overlapping stack of keepsake-style prints:
  - the birthday photo with your grandad,
  - the black-and-white photo of you together.
- Use varied sizes, slight rotations, white photo borders and soft shadows so the three images feel naturally layered rather than placed in a grid.
- Make each photo pop in with a short staggered fade-and-scale entrance when the header appears.
- Keep the full faces and important parts of each photo visible with careful cropping.
- On mobile, tighten and rebalance the overlap so the collage fits above the heading without covering text or creating a large empty gap.
- Respect reduced-motion settings by showing the finished collage without the entrance movement.

## Technical details

- Upload both supplied photos through the project asset system and import their asset pointers into the Story page.
- Replace the current single-photo wrapper in `src/routes/story.tsx` with one responsive, layered collage while preserving all existing Story copy and sections.
- Use the existing theme colours and photo-frame treatment; no new page sections or content changes.
- Verify the Story header at mobile and desktop sizes, including image loading, overlap, text clearance and animation behavior.
