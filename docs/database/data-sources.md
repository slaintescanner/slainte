# Data sources

Source resolver: `src/services/products/sources/resolver.ts`.

Existing adapters include Open Food Facts/open product databases, Irish catalogue and verified catalogue sources, USDA FoodData Central and NIH Dietary Supplement Label Database. The resolver time-boxes external lookups, merges missing field groups and retains field-level provenance. Its code also gives priority to reviewed Irish catalogue records in specified cases.

Existing catalogue entries can respond from cache; verified labels and manufacturer/owner handoffs must survive external refreshes. Do not infer nutrition, ingredients or product origin from a retailer domain, barcode or unrelated variant. Review licensing and source-use requirements separately before broad redistribution.
