# English names, real ingredient lists, and the push to 20,000

Three jobs, in order: clean up the foreign-language rows already stored, fill in the ingredient lists that are missing or unusable, then double the catalogue again with English-language records only, so the problem does not come back.

## 1. English product names

Right now 1,463 stored products carry a foreign-language name (French, German, Polish and similar), for example "Savon liquide gourmandise", "Cremeseife", "Serek homogenizowany waniliowy".

- For every one of those rows, ask the source again for its English name fields. Many packs already carry one, and that is always preferred over a machine translation because it is the wording on the pack.
- Where no English name exists, translate the name with Lovable AI. Brand names, ranges and sub-brands are left exactly as they are (Palmolive, Nivea, Piątnica) and only the descriptive part is translated, so "Serek homogenizowany waniliowy" becomes "Piątnica Vanilla Soft Cheese", not a re-branded product.
- Nothing is invented. If a name cannot be translated with confidence, it stays as it is rather than being guessed.
- Sizes and flavours that appear in the original stay in the English version.

## 2. Ingredient lists

- Re-fetch every stored product from its source asking specifically for the English ingredient list, and use it where one exists.
- Fix the rows where the stored "ingredients" are actually marketing text rather than a real list (for example the French deodorant whose stored text reads "neutralises odours, one-click refill"). These currently look like they have ingredients but cannot be scored properly.
- Fill the 71 rows with no usable ingredient list and the personal care rows stored with an empty list (for example the Lidl antibacterial hand wash).
- Cosmetic and cleaning ingredient names are international Latin names already, so they do not need translating. Only genuinely foreign-language food ingredient text is translated, and the original text is kept in the record.
- Anything still without a usable list after the re-fetch keeps the honest "not enough data" state instead of a made-up score. I will report how many that is.

## 3. From 10,513 to 20,000 products

Everything new is loaded from English-language records only, filtered to Ireland, the United Kingdom and the United States, so no new product arrives with a foreign name. The sources hold far more than enough: roughly 80,000 Irish food records alone, plus 2,570 UK and 5,012 US personal care, and 1,667 UK and 2,173 US household records.

Loading order, each batch checked before the next:

1. Irish and UK food, continuing the shelves already started (dairy, bakery, meats, potatoes, poultry, frozen, protein) and then widening: store cupboard, tinned and jarred food, rice, pasta, sauces, soups, cereals, biscuits, crisps and snacks, confectionery, soft drinks, juices, teas and coffees, baby food, free-from.
2. Personal care: the remaining UK and US shampoo, conditioner, shower, soap, deodorant, skincare, sun care, oral care, shaving and make-up shelves.
3. Cleaning and household: the remaining UK and US washing-up, laundry, surface, bathroom and disinfectant shelves.

Same quality rules as before: a real name, a brand, and a usable ingredient list, plus a nutrition panel for food; barcode stays the key so nothing is duplicated and nothing already stored is overwritten; scores always come from Sláinte's own scoring code; loading runs in paced batches within the sources' limits.

## Done checks

- Count of foreign-language names left, with examples, and confirmation the translated names read naturally with brands intact.
- Count of products with a usable ingredient list before and after, and how many honestly remain without one.
- Final total at or above 20,000, with the split between food, personal care, cleaning and other non-food, and zero duplicate barcodes.
- Spot-check a sample of renamed and newly loaded products in the app itself, confirming each opens with a score and an ingredient breakdown.

## Technical notes

- Name and ingredient repair runs as a paced script over the stored rows: re-fetch `product_name_en`, `generic_name_en` and `ingredients_text_en` from the originating source by barcode, then fall back to a Lovable AI translation pass for names only, batched, with the original values preserved in the record. Updates go through the data-update path, keyed on barcode; no schema change.
- Marketing-text detection for the ingredient field: a stored list that contains no recognised INCI or food ingredient tokens and reads as prose is treated as missing and replaced only when a real list is available.
- New loading reuses the existing ingestion script and adapters against Open Food Facts, Open Beauty Facts and Open Products Facts with `countries_tags_en` limited to Ireland, the United Kingdom and the United States, inserted ignoring duplicates, with the same completeness filters.
- The non-food guardrails added in the last pass stay in force, so food-sounding wash and cleaner names still land on the non-food path.
- Frequently seen unrecognised ingredients from the new batches get entries in the ingredient reference with a plain-English explanation and a concern level.
