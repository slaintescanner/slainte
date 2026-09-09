# Fill the second phone with a genuine worst offender

The second phone on the homepage currently shows Tayto Cheese & Onion. Its score is bad (21/100), but all three of its additives come back with no attention flags, so the additives screen looks harmless and doesn't demonstrate what the app is for.

## What changes

Replace the second phone's product with a real product that scores badly **and** carries several flagged additives, so the three looping screens read: bad score, poor nutrition, and a list of additives with orange/red warnings.

## How the product gets chosen

1. Search real product data for heavily processed candidates (energy drinks, cheap processed meats, brightly coloured sweets and drinks).
2. Score each candidate through the existing scoring engine — no invented numbers.
3. Pick the one that scores worst while also having at least three additives that our additives database flags with a moderate or high concern level, ideally including artificial colours, sweeteners or nitrites.
4. Use that product's real photo, real name, real per-100 figures and its real additive list and explanations.

If no candidate has genuinely flagged additives, I'll say so rather than dress up a clean list as a scary one.

## The three screens

- Score: real score, band colour, and the real warning tags (too sweet / too salty / additives count with a coloured dot).
- What's inside: real nutrient rows split into The Good Stuff and Watch out for, using the same wording rules as a live scan.
- Additives: each flagged additive with its real name, concern level, warning chip and plain-language explanation from the additives database.

The looping animation, timing and reduced-motion behaviour stay exactly as they are.

## Technical notes

- Edits are limited to `src/components/nura/ai-phone-demo.tsx` plus a new product image asset.
- Product lookup and scoring run through the existing `resolveProduct` / `calculateFoodScore` / `buildNutrientPanel` services via a throwaway script; nothing in the scoring engine changes.
- The additive rows read from the seeded `nura_additives` records so the concern levels shown match what a real scan would show.
- Verified with typecheck, build, and a browser check of the section on mobile and desktop widths.
