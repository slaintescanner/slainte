# Why the Kinetica milkshake showed 0 g protein

## What the data actually says

The app didn't misread anything. The open product database entry for this barcode
(5098732008383, Kinetica High Protein Milkshake Strawberry) genuinely lists:

- protein: **0 g** per 100 ml
- salt: **7.6 g** per 100 ml
- sugars 3.9 g, 50 kcal

7.6 g of salt per 100 ml is impossible for a milkshake — that is almost certainly the
protein figure typed into the salt field by whoever submitted the entry, leaving protein
blank. Our saved copy of the product (checked in the database) matches those numbers
exactly, so the wrong values came in from the source and were then used for the score.

The consequence: the drink loses all its protein credit and gets hit with a huge salt
penalty, so the score is badly wrong for this product — and for any other entry with
the same kind of typo.

## What to build: a plausibility check on incoming nutrition data

Add a deterministic sanity layer that runs when product data is saved, before scoring.

1. **Impossible-value rules** (per 100 g/ml):
   - salt > 6 g outside salt/seasoning/stock/soy-sauce style products
   - any single nutrient > 100 g; sugars > carbohydrate; saturated fat > total fat
   - energy far out of line with fat/carb/protein content (Atwater cross-check, generous tolerance)
2. **Action when a rule trips:** treat the offending field as *missing* rather than as a
   real value, and record the reason. Never invent a replacement number.
3. **Detect the swap case:** when salt is implausible *and* protein is exactly 0 or absent,
   flag both fields as unreliable (do not silently move the number to protein — that is a guess).
4. **Try other sources first:** re-run the existing source resolver for the suppressed fields
   (Irish catalogue, USDA, NIH DSLD) before giving up.
5. **Score honestly:** with fields suppressed, the score is computed on what's left and the
   product is marked lower confidence, exactly as products with partial data are today.
6. **Tell the user on the product page:** a short line under the score — "Some nutrition data
   for this product looks unreliable, so this score is provisional" — plus the existing
   "Snap the label" prompt so the real panel can replace it.
7. **Clear the bad cache:** bump the stored copy for products that fail the check so the
   next scan re-resolves them instead of serving the suspect numbers.

## Technical notes

- New module `src/services/score/plausibility.ts`: pure functions taking the normalised
  nutriment object, returning suppressed keys + reasons. No network, fully testable.
- Hook it into `src/services/products/sources/resolver.ts` (after field resolution) and into
  the store path used by `storeResolved`, so both fresh scans and refreshes go through it.
- `src/services/score/foodScore.ts` already tolerates missing nutrients; feed it the
  filtered object and pass the reasons through to the existing confidence field.
- Salt-product exemption reuses the existing salt/seasoning detection in `thresholds.ts`.
- UI: one provisional-data line in `src/components/nura/score-hero.tsx` (or the summary block),
  no layout change.
- Vitest cases: the Kinetica record (protein 0 + salt 7.6), Saxa salt (must stay valid),
  a normal yogurt (unchanged), sugars > carbs, and a missing-nutrition product.

## Out of scope

- No change to the scoring weights, bands, or guardrails.
- No editing of the public database entry, and no guessed values written to our own records.
