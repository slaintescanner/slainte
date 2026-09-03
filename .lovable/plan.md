# Hero copy update

## Goal
Refocus the homepage hero headline on health, and move the scanner/value proposition into the supporting copy below it.

## Changes
1. In `src/components/nura/hero.tsx`:
   - Change the H1 from `Scan food and supplements.` to `Make better choices for your health.`
   - Update the subheadline to carry the scanning / score promise, e.g.:
     `Scan food and supplements to get a simple 0–100 Sláinte Score. Understand what's actually in the products you consume.`
   - Keep the existing CTA button text (`Scan your first product`) and `/dashboard` link unchanged.
2. No layout, spacing, or visual changes beyond the text strings.

## Outcome
Hero leads with the health benefit, while the scanner mechanic and 0–100 score remain immediately visible in the subheadline.
