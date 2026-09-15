# Hand-drawn arrow + note beside the Dylan & grandad photo

Add a playful, scrapbook-style annotation around the childhood photo on the Story page: a hand-drawn dashed swirl arrow pointing at the boy (Dylan, on the left of the photo), labelled "that's me, with my uncle".

## What changes

- `src/routes/family.tsx` — the photo block (`Section` under the page hero, lines ~61-71) becomes a relative container:
  - The photo stays exactly as it is (rounded, bordered, shadow, centred).
  - Beside/above the photo, a note reads: **that's me, with my uncle** — set in a casual, slightly rotated handwritten style (italic, small, accent-toned text in a token colour), like a margin note in a photo album.
  - Between note and photo, a hand-drawn curved arrow rendered as an inline SVG: a squiggly/dashed (broken-line) path with a small arrowhead, pointing at the left side of the photo where Dylan stands. Uses `currentColor` / accent token, no hardcoded colours, with a gentle draw-in feel (simple CSS, static and subtle — no float).
- On mobile the note + arrow stack neatly (note above, short arrow down to the photo) so nothing overflows the small viewport.

## Guardrails

- No changes to the photo itself, its asset, or any other section.
- No float/motion beyond a subtle static style, consistent with the earlier "stop the motion" decision.
- Everything in presentation code only; no data, scoring, or route changes.

## Verification

- Playwright screenshot of the photo section on desktop and mobile widths to confirm the arrow points at the left figure and nothing overlaps.
- Build clean before handing back.
