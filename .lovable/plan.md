# Playful icons in "One scan. One score."

The section currently has only numbers and plain bars. We add Lucide icons in the same
playful style as the product page (protein, salt, additive rows) — no new assets needed.

## What changes

All edits in `src/components/nura/steps.tsx`.

**1. Step cards get icons**

- 01 Scan → `Barcode` icon
- 02 Score → `Gauge` icon
- 03 Understand → `Lightbulb` icon

Each icon sits in a rounded square chip (like the product-page nutrient icons):
`bg-accent/12` background, accent-coloured icon, above the step number.

**2. Score band rows get a matching icon**

- Excellent (75–100) → `Trophy` / `Leaf`
- Good (50–74) → `ThumbsUp`
- Poor (25–49) → `TriangleAlert`
- Bad (0–24) → `CircleX`

Coloured to match each band's existing tone so the scale reads at a glance.

**3. Apple mascot stays** as-is (already placed top-right).

## Out of scope

- No changes to scoring, bands, or copy.
- No other sections touched.
