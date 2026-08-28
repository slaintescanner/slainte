# Phase 2: Product Data Layer (additive, nothing removed)

## What I think of the spec

It is solid and matches the direction we already took. Three things it gets right that we only half do today: caching products in our own database instead of hitting Open Food Facts on every scan, splitting ingredients into ordered rows instead of one text blob, and being honest about missing data instead of quietly implying a full analysis.

Two notes:
- Our current `products` table already caches barcode lookups, so we do not need a rebuild. We layer the richer Phase 2 tables beside it and keep `products` as the fast read the scanner and score already use.
- The spec says Phase 2 must not produce a score. Our Nura Score already exists and stays exactly as is. Phase 2 only feeds it better data.

## What gets added

Nothing existing is changed or removed. Current scan flow, score card, additive breakdown and history keep working unchanged.

**New tables**
- `nura_products`: the richer product record (generic name, brands, categories, countries, NOVA, ingredient/nutrition hashes, data quality score, completeness, source provenance, last checked).
- `nura_product_ingredients`: one row per ingredient with its position in the list, normalised name, percentage when declared, additive flag and E number.
- `nura_product_additives`: which additives were detected in which product, how they were detected, and confidence, linked to the existing 308-record `nura_additives` table.
- `nura_product_nutrition`: per 100g and per serving values, kept separate so we never compare one product's serving against another's.
- `nura_product_allergens`: contains / may contain / traces kept distinct, never folded into the score.
- `nura_category_mapping`: maps messy source categories onto Nura's own clean category list.
- `nura_product_corrections`: user-submitted fixes stored as pending, never auto-applied.

All public tables get grants and read-only public policies for product data, with writes restricted to server-side ingestion. Corrections are insertable by signed-in users and readable only by their submitter.

**New ingestion layer**
- Deterministic barcode normalisation (string only, leading zeroes preserved, GTIN length and check digit validated, original scanned value kept for debugging). Invalid barcodes return product-not-found instead of a guessed lookup.
- Open Food Facts moved to v3 with a descriptive User-Agent, called server-side only, and only when we do not already have the product cached.
- Normalisation and validation step that fills the new tables, computes ingredient/nutrition hashes, a 0 to 100 data quality score and a completeness band.
- Refresh rules: recheck a new product after 7 days, established products after 30 to 90 days, immediately on user report. If a hash changes, flag `product_changed` for a future "formula changed" notice.

**New UI, additive only**
- A "Data quality" line on the product page showing completeness in plain language, clearly separate from the Nura Score.
- Allergens shown as their own prominent block with contains vs may contain distinguished.
- Missing nutrition or ingredients stated openly rather than left blank.
- A "Suggest a correction" link on the product page feeding `nura_product_corrections`.

## Technical notes

- New migration only, no drops or column changes on `products`, `scans`, `profiles`, `step_days` or `nura_additives`.
- Ingestion lives in server functions (`src/services/products/*.functions.ts`) with a normalisation module and a quality-score module beside the existing adapter; the adapter is extended, not replaced.
- The scanner keeps reading its current fast path, with the richer record read alongside it so the existing score inputs are untouched.
- No em dashes anywhere in the copy.
