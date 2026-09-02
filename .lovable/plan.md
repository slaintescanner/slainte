# Filling in missing product data

Some barcodes resolve to a real product record, but the source has no ingredient list, no allergens, or no nutrition. Right now the page simply reports what is missing, so there is nothing to score and nothing to learn from. This adds two layers: more automatic sources, then a label photo the user can snap when data is still missing.

## Layer 1: more automatic sources

When the first lookup returns a record with no ingredients or no nutrition, Nura keeps looking before showing a gap:

1. Open Food Facts (current behaviour, English and Ireland preferred).
2. Open Products Facts and Open Beauty Facts (already in the chain, kept).
3. USDA FoodData Central branded foods, matched on barcode, for ingredients and nutrition.
4. NIH Dietary Supplement Label Database for supplements: ingredient panel, serving size, form.

Whichever source first supplies the missing piece is merged into the product record field by field, so a good name and photo from one source can sit beside an ingredient list from another. Every field records where it came from.

## Layer 2: snap the label

If data is still missing after all sources, the product page shows a clear action: "Add the label" with two capture options, ingredients panel and nutrition panel. The photo is read by AI vision and returned as structured data:

- ingredient list in order, with additives and E numbers detected through the existing additives engine
- allergens, matched to the standard 14
- nutrition per 100 g or 100 ml, plus serving size when printed

The user sees what was read before it is saved, and can correct the text. Once confirmed, the data is stored against the barcode, the Nura Score calculates, and the next person to scan that product gets it instantly.

## Trust and labelling

Recommendation: show the score immediately, with the source labelled. Holding the score back until a second submission would leave most user-added products permanently unscored, since few products get scanned twice early on, and it punishes the person who did the work. Instead:

- Products with photo-derived data show a quiet line: "Data read from a label photo you added."
- The score is shown normally, since the maths is the same deterministic engine on the same fields.
- "Suggest a correction" stays available on every product, so a wrong read is fixable.
- Data confidence stays visible in the existing data quality panel, dropping a band for photo-derived fields.

## Technical notes

- Extend the lookup chain in `src/services/products/openFoodFactsAdapter.ts` into a source resolver: keep the current hosts, add USDA FoodData Central and the NIH supplement label database as adapters behind the same `RawLookup` shape, and merge per field rather than first-record-wins.
- Store per-field provenance on `nura_products` (source per field group: name, image, ingredients, nutrition, allergens) so merged records stay auditable. Additive migration only, nothing removed.
- New server function for label reading: photo uploaded to a private storage bucket, signed URL sent to a Lovable AI vision model, response validated with Zod into the existing normalise shape, then written through `ingest.server.ts` so ingredients, additives, allergens, and nutrition all land in the existing child tables.
- USDA FoodData Central needs an API key; the NIH label database is open. The key is requested as a secret when that adapter is built.
- New UI: label capture flow (camera or file), a review screen showing parsed ingredients and nutrition before saving, and a provenance line on the data panel.
- Reuse the existing correction table for user edits after saving.

## Build order

1. Source resolver plus per-field merge and provenance, with USDA and NIH adapters.
2. Storage bucket and label reading server function, tested against a real label photo.
3. Capture and review UI on the product page, wired into ingestion and scoring.
