# Story page — photo header with layered backdrop

Move your photo (you with your grandad) up beside the "Our Story" headline, styled like a framed keepsake — not a generic image block.

## What you'll see

- The top of the Story page becomes a two-column header on desktop: photo on the left, "Our Story" + the intro text on the right. On mobile the photo stacks above the headline.
- The photo is small and tilted a couple of degrees, like a photo pinned to the page, with layers behind it:
  - a soft accent-green blur behind everything (like the phone visuals),
  - a second offset frame card peeking out behind it (shifted down-right),
  - a slight paper-white border on the photo itself so it reads as a photo print, not a raw image.
- The current large photo block further down the page is removed (the photo moves; it isn't duplicated).

## What changes

1. `src/routes/family.tsx`
   - Replace the `<PageHero>` for this page only with a local `StoryHero` component (grid: photo column + text column, `items-center`, photo left on desktop / above text on mobile).
   - The photo frame: `relative` wrapper containing (back to front) a blurred `bg-accent/25` circle, a rotated offset card (`rotate-3 translate-x-3 translate-y-3`, `border border-border bg-card`), and the photo itself (`-rotate-2`, rounded, white inner padding ring via `bg-card p-2`, shadow).
   - Delete the old standalone photo `Section` block under the hero.
   - `PageHero` in `page-shell.tsx` stays untouched — every other page keeps its current header.
2. No changes to text, routing, or any other page.

## Technical details

- Only `src/routes/family.tsx` is edited; the photo asset import (`dylanGrandadImage`) is already in place and reused.
- Colours come from the existing accent/border/card tokens — no hardcoded colours.
- The heading remains the page's single H1 ("Our Story"), so nothing changes for SEO.
