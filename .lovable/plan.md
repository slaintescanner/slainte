# Stop donuts and sweet bakery scoring well

## What's happening now

The Tesco "Pink Iced Ring Donuts" record scores 55 (Good). Confirmed from the cached row: it has no ingredients list, no additive list, no salt figure and no processing (NOVA) level — only energy 426 kcal, 24.6 g fat, 11.7 g saturated fat, 13.5 g sugars per 100 g. Its category is even mis-tagged as "nuts".

Because the ingredient list is empty, the model treats it as a perfectly clean label and awards the additive component full marks, which drags the final number up to the maximum the nutrition allows (nutrition scores 40, plus the 15-point clean-label headroom = 55). Nothing in the model recognises the product as a sweet bakery item.

Two separate problems: missing data is rewarded, and cakes/donuts/pastries have no guardrail the way sauces and crisps now do.

## The fix

1. **Sweet bakery and confectionery guardrail** — recognise donuts, doughnuts, iced rings, cakes, muffins, pastries, croissants, cookies/biscuits, brownies, sweet buns, candy/sweets and chocolate bars by name, brand, category and tags. These get no clean-label headroom and are capped in the Bad band (max 24) when they are dense on sugar or saturated fat per 100 g (the donut clears this easily). A genuinely light item that falls under every density line is still scored on its own merits.

2. **Stop rewarding missing data** — when a product has no ingredients text and no additive list, the additive component no longer scores as "clean". It gets a neutral mid value instead, and the clean-label headroom is withheld until there is an actual ingredient list to back it up. This stops any thin record from floating up to a Good rating.

3. **Whole-food and organic exception** — the existing whole-food floor and the organic flag keep their behaviour: an unprocessed, additive-free single-ingredient food is unaffected by the bakery cap, since the guardrail only fires on products matching the sweet-bakery patterns.

Bands, weights, Nutri-Score maths and additive assessment are untouched.

## Technical notes

- `src/services/score/thresholds.ts`: add `SWEET_BAKERY_PATTERN`, `SWEET_BAKERY_DENSITY` (sugars and saturated fat per 100 g), `SCORE_CAPS.sweetBakeryMax = 24`, and a constant for the neutral additive score used when ingredient data is absent.
- `src/services/score/foodScore.ts`: add `isSweetBakery` / `isDenseSweetBakery` alongside the existing condiment and snack helpers; include sweet bakery in the `noHeadroom` set; push the 24 ceiling for dense items; withhold headroom and substitute the neutral additive component when `ingredientsText` and `additives` are both empty; add a reason line ("Sweet bakery items are dense in sugar and fat for their weight.").
- Re-score the cached catalogue and report before/after for the donut, plus controls: plain yoghurt, olive oil, honey, almonds, eggs, tuna, Doritos, ketchup, table salt — confirming no whole food regresses.
