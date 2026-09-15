# Curly arrow between the intro and "The moment it clicked"

Add a hand-drawn, dashed curly arrow in the bright apple green, sitting just below the opening intro section on Our Story and curving down to point at "The moment it clicked".

## What it looks like

- A single curling, broken (dashed) line that starts under the intro text, loops once, and ends in a small arrowhead aimed at the heading below.
- Bright lime green, the same colour as the apple in the logo.
- Slightly off-centre so it feels drawn by hand rather than centred and mechanical.
- Decorative only: no text, no motion, hidden from screen readers.
- On narrow screens it renders smaller and stays centred so it never crowds the edges.

## Technical notes

- New component `src/components/nura/curly-arrow.tsx`: inline SVG with a `stroke-dasharray` path plus an arrowhead path, `stroke="currentColor"`, `fill="none"`, `aria-hidden`, accepting `className`.
- Rendered in `src/routes/family.tsx` between `<StoryHero />` and the following `<Section className="pt-0">`, wrapped in a small centred div with the logo-apple green (`text-[#8CCF3F]`, matching the logo apple), sized `h-20 sm:h-28`.
- No copy, layout, scoring or data changes.
