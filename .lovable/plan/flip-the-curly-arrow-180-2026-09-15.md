# Flip the curly arrow 180°

## What changes
On the Our Story page (`/family`), the bright-green curly arrow that sits between the intro and "The moment it clicked" currently starts near the intro text and curls downward, with the arrowhead pointing down.

Flip it 180° so it faces the opposite direction (arrowhead pointing up, curl at the bottom).

## How
- `src/routes/family.tsx` — the single `CurlyArrow` usage (around line 95) gets `rotate-180` added to its `className`. The arrow component itself is untouched, so nothing else using it changes.
- Check the resulting placement still sits sensibly between the photo/intro block and the next section; nudge the small offset wrapper (`-mt-6`, `sm:pl-56`) only if the flipped arrow now collides with text.

## Verification
- Build clean, screenshot the `/family` header area to confirm the arrow is flipped and doesn't overlap the heading.
