# Better Swaps

Source: `src/services/recommend/engine.ts`, `swaps.server.ts`, `src/utils/swaps.functions.ts`.

The existing engine identifies like-for-like alternatives using the same product scoring paths, category/shelf rules and measured differences. The current algorithm version is v4; standard minimum gain is 8 points and maximum swaps is 5, with reviewed pair logic subject to higher score and safety rules.

Irish origin influences ranking, not product score or eligibility. Use `isIrishProduct` rather than barcode origin as evidence of Irish production.

Recommendation profiles are precomputed in `recommendation_products`. The backfill script is `scripts/backfill-recommendations.ts`; run only with explicit environment and write approval. Maintain server-side membership checks and verify any ranking changes against regression tests.
