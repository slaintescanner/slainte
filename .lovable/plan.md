# Stop condiments scoring as "Good"

## What's happening now

I checked the cached record for Hellmann's Spicy Ranch (per 100 g: 320 kcal, 31 g fat, 3.1 g saturated fat, 1.475 g salt, 4 g sugars) and traced it through the current model:

- Its nutrition component lands at 50/100.
- Its additive list is clean, so the ingredients component scores near the top and pulls the weighted total up to roughly 66.
- The existing "nutrition headroom" rule then caps it at nutrition + 15 = 65, which lands in **Good**.

So a 31%-fat dressing is presented as Good purely because it has a short, clean ingredient list. The same happens to mayonnaise, ketchup and similar dressings. The product also has no category stored, so the category rules never fire for it.

## The fix

Treat sauces, dressings and condiments the way table salt and seasonings are already treated: they are eaten by the spoon, not by the 100 g, so a clean label must not lift them.

1. Add a condiment/sauce class alongside the existing seasoning rule, matched on product name, brand text and category tags: mayonnaise/mayo, ketchup, ranch, dressing, salad cream, relish, sauce, gravy, mustard, aioli, BBQ sauce, sweet chilli, hot sauce, pesto, mayo-based dips.
2. For anything in that class, suspend the nutrition headroom, exactly as happens today for seasonings — a clean ingredient list can no longer lift the score above what the nutrition supports.
3. Add a condiment ceiling: when a condiment is dense on any of fat (>= 20 g), salt (>= 1.2 g) or sugars (>= 15 g) per 100 g, the score is capped in the **Poor** band (max 49). Light condiments (salsa, low-sugar tomato-based sauces, plain mustard) are unaffected and can still score Good on their own merits.
4. Wording: the plain-language reason lines gain one condiment line, so the page explains itself — "Scored per 100 g; sauces and dressings are dense for their weight."

Expected outcomes after the change:

- Hellmann's Spicy Ranch: 65 (Good) -> 49 or below (Poor)
- Standard tomato ketchup (high sugars): drops into Poor
- Full-fat mayonnaise: Poor or Bad
- Plain mustard, salsa, low-sugar cooking sauces: broadly unchanged

## Technical notes

- `src/services/score/thresholds.ts` — add `CONDIMENT_PATTERN` next to `SEASONING_PATTERN`, plus `CONDIMENT_DENSITY` (fat 20, salt 1.2, sugars 15) and `SCORE_CAPS.condimentMax = 49`.
- `src/services/score/foodScore.ts` — add `isCondiment(product)`; include it in the existing `noHeadroom` check; push `SCORE_CAPS.condimentMax` onto the `ceilings` array when the product is a dense condiment; add the condiment reason line in `buildReasons`.
- No change to Nutri-Score points, additive assessment, weights or band cutoffs — only the category guard rails and one reason string.
- Verification: re-score the cached product set (including Hellmann's Spicy Ranch, ketchups and mayonnaises) and report old vs new scores, flagging anything that moves unexpectedly.
