# Fix the homepage swap carousel, and extend the hero phone

Two things:

1. Two of the four swap pairs compare different kinds of food (biscuits vs porridge oats, chocolate peanuts vs fresh strawberries). Every pair becomes the same exact type of product, so the better option is something you'd genuinely buy instead.
2. The first phone on the homepage gets more frames, including a poor-scoring protein drink from a well-known brand with real additives on the label.

## Part 1 — the four swap pairs

| Category | Lower scoring | Better option (same type) |
| --- | --- | --- |
| Crisps | Tayto Cheese & Onion | Keogh's Sour Cream & Onion (already like-for-like, keep) |
| Sweet biscuits | Oreo Original | A plainer biscuit of the same type (oat/digestive style) |
| Chocolate spread | Nutella | Another chocolate hazelnut spread, not peanut butter |
| Chocolate sweets | M&M's Peanut | A plain dark chocolate bar or chocolate-covered nuts |

How each replacement is chosen:

1. Look up real barcodes for candidate products sold in Ireland.
2. Score each one through the existing Sláinte scoring, unchanged.
3. Keep a candidate only if it is genuinely better than the product it replaces, and only if it has real nutrition data and a real product photo.
4. If no honest better option exists in a category, that pair is swapped for a category where one does exist, rather than fudging the numbers.

The three small tags under each product are rewritten to match the real data for whichever products are used.

## Part 2 — more hero frames

The first phone currently loops a score screen and a "What's inside" screen for the Kinetica chocolate shake. It gains a second product: a well-known protein drink that scores poorly and carries real additives, including sweeteners.

- The brand must be a household name, verified by barcode, with real nutrition and a real additive list — no obscure or invented product.
- New frames: its score, then its additives screen showing the actual E-numbers and concern colours.
- The loop becomes: good shake score, good shake what's inside, poor shake score, poor shake additives.
- Timing stays smooth and the reduced-motion version still shows a single static frame.
- Candidates are checked first and the exact product confirmed before it goes in.

## What does not change

- The scoring method and all scores stay exactly as they are.
- Carousel behaviour (swipe, arrows, linked pairs, dots) stays as is.
- Scanned product pages and the in-app "Better choices?" section are untouched.

## Technical notes

- Edits confined to `src/components/nura/comparison.tsx`, `src/components/nura/hero-phone-demo.tsx`, and new assets under `src/assets/` uploaded via the asset CLI.
- Candidate scores verified against the live product lookup and `calculateFoodScore`, not hand-written.
- The hero loop keyframes are extended rather than rebuilt, keeping the existing gapless timing fix.
- Unreferenced image assets are removed only if nothing else uses them.
