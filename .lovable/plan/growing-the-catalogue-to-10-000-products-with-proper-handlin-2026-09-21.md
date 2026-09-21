# Growing the catalogue to 10,000 products, with proper handling of non-food names

The catalogue holds 3,413 products today. This plan adds roughly 6,600 verified products across the Irish shelves you listed, and fixes the classification trap where a body wash called "Shower Milk" is treated as a food.

## Part 1: Guardrails first

The loading runs after the classification fix, so nothing new arrives mislabelled.

Three new non-food categories are added: personal care, household cleaning, and baby/other non-food.

A product is treated as non-food when any of these is true:
- It came from the beauty or household product databases.
- Its ingredient list is clearly a cosmetics or cleaning list (aqua, sodium laureth sulfate, parfum, limonene, linalool and similar) and there is no nutrition panel.
- Its name matches a personal care or cleaning phrase: shower milk, cleansing milk, body milk, body butter, shea/cocoa butter, lip butter, hand cream, shaving cream, body cream, hair mask, hair food, sugar scrub, salt scrub, coconut milk shampoo, almond milk conditioner, milk bath, honey soap, oat body wash, cream cleanser, bleach cream, and the like.

These checks run before any food keyword, so "milk", "butter", "cream", "oats", "honey", "coconut" and "sugar" in a pack name can no longer pull a wash or a cleaner onto the food path.

Only when none of the non-food signals fire does the existing food keyword mapping run.

Existing rows are re-checked and corrected in the same pass, including the Palmolive Shower Milk that is currently stored as "milk".

Unclear cases stay unknown rather than being guessed, and unknown packs keep showing the honest "not enough data" state instead of a made-up score.

## Part 2: Loading the products

Each group is loaded and verified before the next starts, so problems are caught early.

1. Dairy and fresh staples: Irish and plant milks, butters and spreads, cheeses.
2. Bakery: pans, wholegrain, batch, soda bread, sourdough, wraps, pittas, bagels.
3. Meats and potatoes: hams, sausages, rashers, puddings, deli slices, fresh and prepared potatoes.
4. Poultry, meat, frozen and protein: fresh and breaded chicken, steaks and mince, frozen veg, fish, chips and ready meals, protein milks, puddings, bars and shakes.
5. Cosmetics and washes: body wash, shower gel, hand soap, shampoo, conditioner, face cleanser, deodorant, moisturiser.
6. Cleaning and household: washing-up liquid, dishwasher tablets, laundry liquid and pods, surface sprays, toilet cleaner, wipes.

Irish and UK brands and supermarket own labels are prioritised throughout.

## Quality rules

- A product is only stored with a real name, a brand, a full ingredient list, and either a full nutrition panel (food) or a full ingredient list (non-food).
- No duplicates: barcode is the key, existing rows and anything you or other users added are never overwritten.
- Scores are always produced by Sláinte's own scoring code, never typed in.
- Loading is paced in batches to stay within the source limits.

## Checks before it is called done

- Final count reported, with the split between food, personal care and household.
- A sample of tricky names (shower milk, body butter, coconut milk shampoo, milk bath, cream cleanser) confirmed as personal care with a real ingredient score.
- A sample of genuine foods with the same words (dairy milk, Kerrygold butter, cream, oats) confirmed still scored as food.
- Zero duplicate barcodes confirmed.

## Technical notes

- Non-food detection lives in `src/services/products/categories.ts`, sharing the cosmetic/household patterns and `looksLikeCosmeticLabel` from `src/services/score/cosmeticScore.ts`, so scoring and categorisation can never disagree. Non-food checks run before the food `RULES` loop; `SLÁINTE_CATEGORIES` gains `personal_care`, `household_cleaning`, `non_food_other`.
- A one-off backfill re-runs `classifyCategory` over stored rows in `products` and `nura_products`, updating category and category confidence only where the new result is non-food or more confident. No schema change needed.
- Ingestion uses the existing adapters and `ingest.server.ts` shape against Open Food Facts, Open Beauty Facts and Open Products Facts by category plus Ireland/UK country filters, inserted with `ON CONFLICT (barcode) DO NOTHING`.
- Frequently seen unrecognised cosmetic and cleaning ingredients get entries in `src/services/score/cosmeticIngredients.ts` with a plain-English explanation and concern level, so new non-food products show a real breakdown rather than a blank panel.
