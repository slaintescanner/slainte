# Story page — make the layered shapes behind the phones actually visible

## Why they're invisible

The decorative circles behind each phone are pushed behind the page layer (`-z-10`), so the section's own background paints over them. On top of that the tints are very faint (15% colour) against the pale page, so even where they aren't covered they read as nothing.

## The fix

- Stop pushing the shapes behind the page. They sit in front of the section background, and the phone itself is lifted above them instead — the same technique the homepage hero already uses for its big circle.
- Strengthen the tints so they read on a pale background: the soft blurred glow goes to roughly 30% colour, the outline ring to about 45%, the solid circle to about 22%.
- Keep the same arrangement already in place: one large blurred glow behind the phone, an outline ring off the top-right, a solid circle off the bottom-left, and the soft shadow under the phone — all tinted to the product's score colour (red for Bad, orange for Poor, greens for good).
- Same treatment applies to the Ireland shape's green glow and ring.

Nothing else about the phones, scores or text changes.

## Technical details

- `src/components/nura/story-phone.tsx` — in `FloatFrame`, drop `-z-10` from the three decoration divs, keep them absolutely positioned before the phone in the DOM, and wrap `PhoneMockup` in a `relative z-10` container so it stays on top. Bump `bandTints` opacities (`bg-*/30`, `border-*/45`, plus a lighter `bg-*/22` for the solid circle).
- `src/routes/family.tsx` — same z-index correction on the two decoration divs behind `IrelandShape`, and give the shape wrapper `relative z-10`.
- Verify with a Playwright element screenshot of `#goldilocks`, `#moment` and `#ireland`, then confirm the build log is clean.
