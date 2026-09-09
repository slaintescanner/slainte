# Fix the homepage swap carousel: like-for-like comparisons

Right now two of the four pairs compare different kinds of food (biscuits vs porridge oats, chocolate peanuts vs fresh strawberries). That undercuts the point of a swap. Every pair will become the same exact type of product, so the better option is something you'd genuinely buy instead.

## The four pairs

| Category | Current, lower scoring | Suggested better option (same type) |
| --- | --- | --- |
| Crisps | Tayto Cheese & Onion | Keogh's Sour Cream & Onion (already like-for-like, keep) |
| Sweet biscuits | Oreo Original | A plainer biscuit of the same type (e.g. oat/digestive style) |
| Chocolate spread | Nutella | Another chocolate hazelnut spread, not peanut butter |
| Chocolate sweets | M&M's Peanut | A plain dark chocolate bar or chocolate-covered nuts |

Exact replacement products are chosen only after the real barcode data checks out, so nothing on the page is invented.

## How each replacement is chosen

1. Look up real barcodes for candidate products sold in Ireland.
2. Score each one through the existing Sláinte scoring, unchanged.
3. Keep a candidate only if it is genuinely better than the product it replaces, and only if it has real nutrition data and a real product photo.
4. If no honest better option exists in a category, that pair is swapped for a category where one does exist (rather than fudging the numbers).

The three small tags under each product (too sweet, no additives, and so on) are rewritten to match the real data for whichever products are used.

## What does not change

- The scoring method and all scores stay exactly as they are.
- The carousel behaviour (swipe, arrows, linked pairs, dots) stays as is.
- Scanned product pages and the in-app "Better choices?" section are untouched.

## Technical notes

- Edits are confined to `src/components/nura/comparison.tsx` plus any new image assets under `src/assets/`.
- Candidate scores are verified against the live product lookup and `calculateFoodScore`, not hand-written.
- Any image asset no longer referenced (e.g. the oats or strawberries shots, if they drop out) is removed only if nothing else uses it.
