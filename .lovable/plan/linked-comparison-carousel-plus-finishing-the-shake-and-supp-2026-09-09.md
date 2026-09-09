# Linked comparison carousel (plus finishing the shake and supplement swaps)

## 1. Turn the homepage comparison into a linked carousel

Today "Better choices, made simple." shows one fixed pair (Tayto vs Keogh's). Replace it with a carousel of four pairs. The two sides are one slide each, so when a user swipes or clicks an arrow both the lower-scoring product and its better alternative move together — they always stay matched.

- Four pairs, each a real product with a real photo and a score from the live scoring engine (no invented items or numbers):
  1. Crisps: Tayto Cheese & Onion (21, Bad) to Keogh's Spicy Sweet Chilli (49, Poor)
  2. Breakfast: a sweetened breakfast biscuit to Flahavan's Organic Porridge Oats (79, Excellent)
  3. Sweet snack: a chocolate/confectionery item to Keelings Strawberries (93, Excellent)
  4. Drink: a sugary or artificially sweetened soft drink to Kinetica High Protein Milkshake (74, Good)
- Left card keeps the plain border and "Lower scoring option"; right card keeps the accent border and "Sláinte recommends this one".
- Controls: swipe on mobile, arrows on desktop, dot indicators showing which of the four pairs is active. Looping enabled, keyboard accessible, and no auto-advance that fights a reader.
- Score numbers, band names and colours keep coming from the existing band thresholds.
- If a chosen pairing has no clean data in the barcode database, substitute the nearest real product in the same category and say which one changed.
- Add product tabs with icons, too salty, high in protein etc. 

## 2. Finish the two items already in progress

- First phone screen: swap to the Kinetica High Protein Milkshake barcode that has correct label data. The live engine scores it 74/100 (Good), with energy, sugars, saturated fat and salt as positives, protein 7.6 g and 4 additives (one sweetener) listed under watch-outs. Update the demo screens to those real figures.
- Supplements section: three different brands, one product each — Kinetica (whey protein), Optimum Nutrition (creatine), Per4m (cream of rice) — with real photos and engine-produced scores. If a brand has no usable barcode record, use the closest real alternative and name the swap.

## Technical notes

- Carousel built on the existing `embla-carousel-react` wrapper at `src/components/ui/carousel.tsx`; one Embla instance per section so both sides share a single scroll position.
- Files: `src/components/nura/comparison.tsx`, `src/components/nura/hero-phone-demo.tsx`, `src/components/nura/categories.tsx`, plus new image assets in `src/assets/`.
- Product data via Open Food Facts through the existing resolver, scored with `calculateFoodScore`; the database is rate limited, so lookups are done one at a time. No scoring logic changes.
- Verify with typecheck, build, and a browser pass of the homepage at mobile and desktop widths, including a carousel advance.