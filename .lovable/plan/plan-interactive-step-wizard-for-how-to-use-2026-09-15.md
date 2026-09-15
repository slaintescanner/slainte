# Plan: Interactive step wizard for How to use

Replace the static 2×2 step card grid on `/how-to-use` with the selected "Modern progress stepper" direction: one step visible at a time, navigated by numbered step buttons and Previous / Next controls.

## What changes

- **New step wizard** on the How to use page, in place of the four static cards:
  - Dark green rounded panel holding the whole experience.
  - A row of four numbered circles (01–04) joined by a thin progress line; the active step is filled cream, the rest are dimmed. Clicking any circle jumps to that step.
  - A large panel showing the current step: small "Step 01" pill, the step title, and the exact existing body copy.
  - Step 03 keeps its coloured dots (green 75–100, yellow 50–74, orange 25–49, red 0–24) shown as rows with their ranges.
  - Previous and Next buttons along the bottom; Previous is dimmed on step 1, Next becomes a "Create free account" link on step 4.
  - Steps cross-fade when switching; active circle animates.
- The heading above ("It takes four seconds / Sign up for free." and its subtext) and everything below (colour badges section, premium features, CTA) stay exactly as they are.
- No phone mock-up visual from the prototype — the panel shows step content only, keeping it honest with no invented screenshots.

## Technical details

- New component `src/components/nura/step-wizard.tsx`: client-side `useState` for the active step, buttons for each circle and Previous/Next, keyboard accessible (real `<button>` elements with `aria-current`).
- Uses existing semantic tokens only (`bg-primary`, `bg-card`, `text-card-foreground`, `bg-risk-free/low/moderate/high` for the dots) — no hardcoded hex.
- `src/routes/how-to-use.tsx`: replace the `CardGrid` steps block with `<StepWizard />`; step copy (including the ReactNode body for step 03) moves into the new component.
- No changes to copy, routes, data, or other pages.
