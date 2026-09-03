# Fix stale scanner results

## What I checked

- The Sláinte Score is **not** stored anywhere. `product.$barcode.tsx` recalculates it live with `calculateFoodScore`, and the `products.score` column is `null` for the Saxa row — so the score you saw came from the current engine, not an old saved number.
- The Saxa row in the product cache (`5036040129000`, "So-Low 50% Less Sodium") was written on **28 Aug** and is thin: energy, protein, sugars, saturated fat and fibre are all `0`, salt is `47.25`. That is cached data from before the newer lookup work, and it feeds straight into the score.
- The product page caches the lookup for 5 minutes in TanStack Query; the server lookup returns the cached DB row and only refreshes it in narrow cases (missing image, "thin" record heuristics).

So the likely cause is stale cached **product data**, not stale scoring. That is what the plan targets, with a verification step first.

## Plan

1. **Confirm the cause**
   Re-fetch the Saxa barcode from the live sources and compare the fresh nutrition values with the cached row. If the fresh data differs, the cache is the cause and steps 2-4 fix it. If it matches, the score itself is the discussion and I will report back instead of guessing.

2. **Add cache freshness (TTL)**
   Give cached product rows an age limit (proposed: 7 days). On lookup, if `updated_at` is older than the TTL, re-fetch from the sources, merge, and write back before scoring. Serve the cached row immediately if the refresh fails, so scanning never breaks.

3. **Tighten the "thin record" test**
   Today a row can pass as complete while every nutrient is `0`. Treat all-zero energy/protein/sugars/saturated-fat as missing data and trigger a refresh, which is exactly the Saxa case.

4. **Add a manual refresh on the product page**
   A small "Refresh product data" action that forces a source re-fetch and re-scores, so you are never stuck with a bad cached record while testing.

5. **Verify**
   Re-scan/reload Saxa plus a couple of previously scanned products, and confirm nutrition values and the resulting score change as expected.

## Technical notes

- Changes concentrate in `src/services/products/products.functions.ts` (TTL check, thin-record heuristic, forced-refresh flag) and a small UI action in `src/routes/product.$barcode.tsx`.
- No scoring changes: weights, bands and thresholds in `src/services/score/*` stay exactly as locked.
- No schema change needed; `products.updated_at` already exists.
