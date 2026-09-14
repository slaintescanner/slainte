# Find products automatically when a barcode misses — without Perplexity

Same goal as before: when a scanned barcode isn't in the databases Sláinte reads, the app goes looking by itself instead of waiting for a photo. Perplexity is dropped — it needs its own paid account. Everything is done with the Firecrawl connection you already have, plus Apify.

## What changes for the person scanning

1. They scan a barcode.
2. If it isn't found, Sláinte immediately shows "Looking this up…" and searches the web for that barcode.
3. If it finds the product with a real ingredient list, the score page appears with the source link.
4. If it finds the product but no ingredients, it says so and offers the ingredients photo.
5. Only if nothing is found do the two photo cards appear, as they do now.

## The services

- **Firecrawl** (already connected, no new account) — its search endpoint looks up the barcode across the web, then its scrape endpoint reads the best result pages. This replaces Perplexity entirely.
- **Apify** (to connect) — ready-made supermarket/retailer scrapers for Irish and UK own-brand items whose pages Firecrawl can't read cleanly. Used only as the second attempt.

If you'd rather not open an Apify account either, the Firecrawl-only version still works; Apify just adds own-brand supermarket coverage.

## Reading the ingredients without AI credits

The AI service ran out of credits, so the ingredient list is pulled from the page text by pattern, not by a model: find the "Ingredients" heading on the scraped page, take the list that follows, stop at the next section (nutrition, allergens, storage, directions). Then the existing checks decide whether it's genuine.

If AI credits come back, the same text can optionally be passed to the model for cleaner extraction — the pattern reader stays as the fallback.

## Honesty rules (unchanged)

- Ingredient text is only saved when it's really a list: ≥30 characters, ≥3 separated parts. Marketing lines like "Thyme, Tea Tree" stay rejected.
- Cosmetics still need ≥4 recognised INCI entries before any score.
- Nothing invented. Unclear result means Sláinte says so and asks for the label photo.
- Source URL recorded and shown on every auto-found product.

## Technical notes

- Connect the `apify` connector (optional but planned). No Perplexity connector.
- New `src/services/products/searchLookup.server.ts`:
  - `POST {gateway}/firecrawl/v2/search` with the barcode plus brand hints, limit ~5.
  - `POST {gateway}/firecrawl/v2/scrape` (markdown) on the top candidate pages.
  - `extractIngredients(markdown)` — heading-based section parse, with allergen-bold markers stripped.
  - Apify `run-sync-get-dataset-items` for retailer pages when Firecrawl yields no list.
  - Gateway auth: `Authorization: Bearer LOVABLE_API_KEY` + `X-Connection-Api-Key`; no artificial timeouts; retry only on 429/5xx.
- `identify.functions.ts` gains `lookupByBarcode`, reusing the existing validation and `storeResolved` caching (7-day TTL, provenance).
- `product.$barcode.tsx`: on resolver miss, auto-run `lookupByBarcode` via `useQuery`, show a searching state, and only render the photo cards once it returns without a usable result.
- Cache misses briefly so a repeat scan doesn't re-run the searches.

## Verification

Run against 0048256297164 (Astonish bathroom cleaner), 4392571420346, and an Irish own-brand grocery item; each must either produce a real sourced ingredient list or fall back honestly to the photo.
