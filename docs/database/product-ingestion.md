# Product ingestion

Key code: `products.functions.ts`, `ingest.server.ts`, `normalise.ts`, `productRow.ts` under `src/services/products/`.

Barcode lookups use the existing product cache and richer layer, then source resolution as needed. Ingestion maintains richer product records and replaces stale child ingredient/additive/allergen rows when appropriate; it records source/category mapping. Preserve original source figures and apply plausibility checks on read.

For new products: confirm barcode and exact variant, capture label evidence, normalise nutrition units, retain serving basis and provenance, assess eligibility, and check product/history consistency. Existing bulk ingestion and swap maintenance scripts can write data; verify environment and run strategy before use.
