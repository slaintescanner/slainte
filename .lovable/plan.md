# Find products automatically when a barcode misses

Today, when a scan isn't in the databases Sláinte reads, nothing happens until the person takes a photo. That is the main reason scans end in "We don't have this product yet." This plan makes Sláinte go looking on its own, using three services, and keeps the photo options only as a last resort.

## What changes for the person scanning

1. They scan a barcode.
2. If it isn't in the food/cosmetic databases, Sláinte immediately says "Looking this up…" and searches the web for that barcode.
3. If it finds the product with a real ingredient list, the score page appears — with the source shown, as it is today.
4. If it finds the product but not the ingredients, it says so plainly and offers the ingredients photo.
5. Only if nothing is found at all do the two photo cards appear, as they do now.

No extra taps in the normal case.

## The three services

- **Perplexity** (new) — asked directly what product a barcode is, and for its ingredients, with source links. This is the first search and handles most misses.
- **Apify** (new) — runs ready-made supermarket/retailer scrapers (Tesco, supermarket and Amazon product pages) to pull a proper structured product page with the verbatim ingredient list, for Irish and UK own-brand items Perplexity can only summarise.
- **Firecrawl** (already connected) — reads the single source page Perplexity points at, to confirm the ingredient list word for word.

Order: Perplexity identifies → Firecrawl confirms the named page → Apify only if the product looks like a retailer own-brand item or the first two produce no usable ingredient list.

## Honesty rules (unchanged, enforced)

- A result is only saved when the ingredient text is genuinely a list: the existing ≥30 characters and ≥3 separated parts check stays, and marketing lines like "Thyme, Tea Tree" are still rejected.
- Cosmetics still need ≥4 recognised INCI entries before any score appears.
- Nothing is invented. If the sources disagree or are vague, Sláinte says it couldn't confirm and asks for the label photo.
- Every auto-found product records where it came from and shows the source link.

## Technical notes

- Connect the `perplexity` and `apify` connectors; both then expose credentials to the server runtime.
- New server module `src/services/products/searchLookup.server.ts`: `identifyByBarcode(barcode)` calling Perplexity chat/completions with a strict extraction prompt (brand, product name, category, ingredients text, source URLs, confidence), then Firecrawl scrape of the best source URL, then Apify actor run (`run-sync-get-dataset-items`) for retailer pages when needed. All three calls go through the connector gateway with `Authorization: Bearer LOVABLE_API_KEY` + `X-Connection-Api-Key`; no artificial timeouts, bounded retries only on 429/5xx.
- Extend `src/services/products/identify.functions.ts` with `lookupByBarcode` server function, reusing the existing accept/reject validation and `storeResolved` caching (7-day TTL, provenance fields).
- `src/routes/product.$barcode.tsx`: on a resolver miss, fire `lookupByBarcode` automatically via `useQuery` and render a searching state; the existing front-photo and ingredients-photo cards render only after it returns without a usable result. `front-photo-identify.tsx` stays for the photo path.
- Cache negative results briefly so a repeat scan of the same missing barcode doesn't re-run three services.
- Note: the AI-photo path reported no credits earlier; the connector lookups do not depend on that key path, but Perplexity/Apify usage is billed through those connections.

## Verification

Test with barcodes that currently fail, including 0048256297164 (Astonish bathroom cleaner) and 4392571420346, plus an Irish own-brand grocery item, and confirm each either produces a real ingredient list with a source or honestly falls back to the photo.
