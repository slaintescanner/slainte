# Not just food: Dove body wash demo + cosmetic "What's inside"

Replace the Softsoap hand soap in the "Not just food." homepage section with a real,
verified Dove body wash, shown as a three-screen animated phone like the other sections.

## Product

Dove Deep Clean Body Wash, barcode `0011111014145`, from the open beauty label database.
Real photo, real full ingredient list. Nothing invented.

Its label contains Methylisothiazolinone and DMDM Hydantoin (both high concern), fragrance,
Sodium Laureth Sulfate and four synthetic colours, so it lands firmly in the red band.

## The three screens (looping, like the other phones)

1. **Score** — product photo, short name, animated 0-100 count-up with the band dot and word.
2. **Ingredients** — every ingredient with its own coloured risk row, high risk first.
3. **What's inside** — a summary of the label: how many ingredients are high, moderate,
   low and no risk, and one plain-language line explaining what pulled the score down.

Screen 3 is new. It will be built as a real feature first, then mirrored in the demo, so the
homepage shows something the app genuinely does:

- A "What's inside" summary block on the cosmetic product page, above the ingredient list,
  showing the risk tally and the plain-language reason, derived from the existing cosmetic
  score. No new data source, no new scoring rules.

Motion respects reduced-motion settings: it holds on the score screen instead of cycling.

## Ingredients get no icons

Coloured risk dots only. Cosmetic ingredients have no recognisable symbols, so icons would be
decoration and clutter the row. This matches the rest of the product page.

## Supporting copy

The paragraphs beside the phone are rewritten for this product: the score, why it is low
(preservative and fragrance concerns, synthetic colours), and that any ingredient can be
tapped for its reason.

## Technical notes

- Upload the Dove front photo as a CDN asset pointer; delete `softsoap-hand-soap.jpg.asset.json`
  once nothing references it.
- New `src/components/nura/cosmetic-phone-demo.tsx` holding the three screens plus the cycle
  timer, following the existing `ai-phone-demo.tsx` pattern; `cosmetics-section.tsx` renders it.
- New summary derivation in `src/services/score/cosmeticScore.ts` (or a small sibling module)
  returning risk counts and a one-line reason from the already-computed cosmetic result.
- New `src/components/nura/cosmetic-whats-inside.tsx` rendered from `product.$barcode.tsx`
  for cosmetic products.
- Demo values are taken from running the real barcode through the cosmetic scorer, then
  hardcoded in the demo component, as with the existing food demos.
- Verify with typecheck, build, and a Playwright pass over `/` and `/product/0011111014145`.
