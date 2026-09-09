# Sláinte character guides on the homepage

Add a small cast of friendly food characters — in the same flat, rounded, smiling style as the broccoli you shared — that sit between homepage sections, point toward what comes next, and occasionally say a short line in a speech bubble.

## The cast

Four characters, drawn in one consistent style (soft flat colour, simple dot eyes, no outlines), each with a clear pointing gesture:

- Broccoli — pointing down (the main guide)
- Apple — waving / pointing right, ties back to the Sláinte apple mark
- Carrot — pointing left
- Water bottle — thumbs-up / pointing down

Each is generated as a transparent image so it can float over any background, then stored as a project asset.

## Where they appear and what they say

| Spot | Character | Layer treatment |
| --- | --- | --- |
| Under the score demo (the 91/100 card), pointing down at the section below | Broccoli, pointing down | Speech bubble: "Better picks below" + dotted line trailing down |
| Beside the "One scan. One score." steps | Apple | Silent, soft shadow puddle underneath |
| Beside the categories list | Carrot | Silent, dotted arc pointing at the list |
| Above the Tayto vs Keogh's comparison | Broccoli, pointing down | Speech bubble: "This one's the better swap" |
| Final call to action | Water bottle | Silent, soft shadow, small waving tilt |

Characters overlap section edges slightly so they visually connect one section to the next.

## Motion and behaviour

- Gentle idle float (a few pixels up and down) and a slight tilt, respecting reduced-motion preferences.
- Speech bubbles fade in when the section scrolls into view.
- Characters are decorative: hidden from screen readers, hidden on the narrowest phone widths where they would crowd the text, and never overlapping a button or heading.

## Technical notes

- Generate the four characters as transparent PNGs, upload each via the assets CLI, and reference the pointer JSON — no binaries committed.
- New component `src/components/nura/mascot.tsx`: a single `<Mascot />` taking character, direction, side, optional bubble text and size; renders the image, optional speech bubble, dotted connector and shadow using existing design tokens only.
- Place `<Mascot />` instances inside the existing section components (`steps.tsx`, `score-demo.tsx`, `categories.tsx`, `comparison.tsx`, `final-cta.tsx`) with absolute positioning inside a `relative` wrapper; no layout or copy changes to those sections.
- Float/tilt keyframes added to `src/styles.css` alongside the existing animation utilities, with a `prefers-reduced-motion` fallback.
- Verify with a build plus desktop and mobile screenshots to confirm nothing clips, overlaps, or overflows.
