# Why Saxa So-Low scores 53, and how to fix it

## What the numbers actually are

The cached record for barcode 5036040129000 is "Saxa So-Low 50% Less Sodium", category `condiments`, NOVA 2, additives `E504`, salt **47.25 g per 100 g**, everything else 0.

Traced through the engine:

```text
Nutri-Score points:  energy 0 + sugars 0 + sat fat 0 + salt 20 (max) = 20 negative
                     fibre 0, protein not counted (negatives >= 11)   = 0 positive
raw = 20  ->  normalised nutrition score = 38

Additive score  = 100  (E504 magnesium carbonate is "no concern")
Quality signals =  95  (NOVA 2 +25, short ingredient list +10)

weighted = 38*0.55 + 100*0.30 + 95*0.15 = 65
cap: nutrition + 15 headroom = 53   <-- final score, band "Good"
```

So the 53 is not a data error and not a bug. Three things combine:

1. **The salt scale tops out at 4 g/100 g.** A product with 47 g of salt gets exactly the same 20 salt points as one with 4.1 g. The engine cannot see how extreme this is.
2. **Raw 20 maps to a nutrition score of 38**, which is already flattering for something that is essentially pure salt.
3. **The additive and quality components lift it further.** A clean, short, minimally processed ingredient list is rewarded — literally true for salt — and the +15 nutrition headroom lands it on 53, inside "Good".

The hexacyanoferrate anti-caking agents (E535/E536) in the ingredients text are also not being picked up as additives, because Open Food Facts only tagged E504. That is a separate, smaller gap.

## Plan

1. **Extend the salt scale beyond 4 g/100 g** so extreme salt keeps accumulating negative points instead of saturating. Add continuation steps (e.g. every 1 g above 4 g adds a point, bounded) so a 47 g product lands far below a 4 g one.
2. **Add a "high negative dominance" rule** in `thresholds.ts`: when a single nutrient is in the extreme range, the final score cannot exceed the nutrition score — the +15 headroom is suspended. A clean label should not lift a product whose nutrition profile is by itself disqualifying.
3. **Recognise seasoning/salt products for what they are.** Table salt, stock cubes and seasonings are eaten in grams, not 100 g portions. Rather than inventing a portion model now, treat them as a category where the extreme-nutrient rule above always applies, so they land in Poor/Bad rather than Good.
4. **Read additives from the ingredients text as a fallback** when the source's additive tags are thin, so E535/E536 here are surfaced in the Additives row and counted.
5. **Re-test** against the products already used as the reference set (Saxa So-Low, Dairygold butter, Coke Zero, Lucozade Sport, Nutella, Greek yoghurt, Skyr, cod liver oil) and report old vs new scores before locking, so nothing near a band boundary shifts unnoticed.

Expected outcome for this product: nutrition score drops well below 38 and the headroom cap no longer applies, putting it in Poor or Bad.

## Technical notes

- `src/services/score/nutriScore2023.ts` — extend the `SALT` threshold array and the general normalisation anchors so raw scores above ~20 keep falling.
- `src/services/score/thresholds.ts` — add the extreme-nutrient cutoffs and the rule that suspends `SCORE_CAPS.nutritionHeadroom`.
- `src/services/score/foodScore.ts` — apply the suspension when building the `ceilings` array.
- `src/services/score/additives.ts` — ingredient-text fallback via the existing `additiveByName` / `additiveCodeFromText` helpers.
- No UI changes; the score card and nutrient panel read everything from these modules already.
