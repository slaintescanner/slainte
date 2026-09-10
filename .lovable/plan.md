# Fix: food scanned as a personal-care product

## What's happening

Snack a Jacks Sour Cream & Chive rice cakes came back as a 100/100 "Excellent" page with "Scored on the ingredient list, the way personal-care products are judged" and 8 ingredients "Not rated yet". Hobnobs got the normal food page (35/100, nutrition breakdown).

Confirmed cause: the check that decides "is this a body wash / cosmetic?" matches the word "cream" anywhere in the product name or brand. "Sour Cream & Chive" trips it, so the rice cakes were sent down the personal-care path and never scored on their nutrition — even though the saved record has full nutrition (410 kcal, 2.6g salt per 100g) and a full ingredient list. Hobnobs escaped only because its name says "Creams" (plural), which the pattern happens not to match.

## The fix

1. Nutrition wins. If a product has any nutrition values on file (energy, sugar, saturated fat, salt), it is food — never route it to the personal-care scorer. This alone fixes Snack a Jacks and every similar case.
2. Remove the words that are ambiguous between food and personal care from the name-based check: "cream", "lotion", "foundation", "soap" on its own, "serum". Keep the unambiguous ones (body wash, shower gel, shampoo, conditioner, deodorant, toothpaste, sunscreen, mascara, lipstick, perfume, etc.).
3. Add a food veto: if the name, brand or category clearly reads as food or drink (cakes, crisps, biscuits, yogurt, chocolate, cheese, ice cream, coffee, sauce, and so on), it stays on the food path regardless of other wording.
4. Personal-care detection then relies mainly on the beauty data source, unambiguous product words, and the existing "two or more INCI-only ingredients and no nutrition panel" rule — which is what correctly caught the Dove wash and the Bondi Sands serum.

## Checks after the change

- Snack a Jacks `5000328250762` shows a food page with a real score and the nutrition breakdown, not 100/100.
- Hobnobs `5000168015415` unchanged at 35/100 Poor.
- Dove body wash `0011111014145` still the personal-care ingredient page at 15/100.
- Bondi Sands serum `0810020171792` still the personal-care page at 84/100.
- Sweep every cached scanned product and list any that are still treated as personal care, to catch other food misfires (e.g. ice cream, cream crackers).

## Technical notes

- `src/services/score/cosmeticScore.ts`: `isCosmeticProduct()` gains an early nutrition-present return `false`, a FOOD_PATTERN veto, and a trimmed `COSMETIC_PATTERN`.
- `src/routes/product.$barcode.tsx` line 102 ordering stays as is; the classifier change is enough.
- Any affected products cached with the wrong path are re-resolved on next view via the existing refresh path; no migration needed.
