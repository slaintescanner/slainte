# Move the "Methodology in the open" card to the Methodology page

The card that sat on the Sovereignty page (scale icon, "We don't hide the formula…" copy, "Read the full methodology" button) moves onto the Methodology page, which is still linked from the footer and product pages.

## Changes

1. `src/routes/methodology.tsx` — add the card as a new `Block tone="card"` section after "The principles": the scale icon, the heading "Methodology in the open", and the transparency copy ("We don't hide the formula…"). The button linking to /methodology is dropped here since you're already on that page.
2. `src/routes/sovereignty.tsx` — remove that section (the page stays, still unlinked from nav/footer).

## Technical details

- Reuse the existing rounded card layout from sovereignty.tsx (border, glow accents, centered text) inside a `Block`/`Section` consistent with methodology.tsx's `PageShell` pattern.
- No other pages, no copy changes beyond dropping the self-referencing button.
