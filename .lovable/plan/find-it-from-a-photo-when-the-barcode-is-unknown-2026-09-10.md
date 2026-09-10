# Find it from a photo when the barcode is unknown

Right now, when a barcode isn't in any database, the only option is to photograph the ingredients panel. Many people are holding a pack whose back label is small, curved or in another language. This adds a first, easier step: photograph the front of the pack, and Sláinte goes looking for the product itself.

## What the person sees

On the "We don't have this product yet" screen:

1. New primary action: **Take a photo of the front** ("Snap the front and we'll go find it").
2. Sláinte reads the brand and product name off the photo.
3. It then searches, in order:
   - our own saved products and the Irish catalogue,
   - the open food, drinks, supplement and cosmetics databases by brand and name,
   - the open web (retailer and brand pages) when the databases have nothing.
4. If it finds a confident match, the normal product page appears, with a line saying which source it came from and a "Not this one?" link back.
5. If it finds nothing, the existing "photograph the ingredients" option stays exactly as it is today.

Nothing is invented. If the search can't produce a real ingredient list, we say so rather than guessing.

## Technical notes

- New `src/services/products/identify.functions.ts` with a `identifyFromPhoto` server function (auth-required):
  - Vision pass on the front-of-pack image via the AI gateway (`google/gemini-3.7-flash`, same shape as `label.functions.ts`) returning `{ brand, productName, category, sizeText, confidence }`.
  - Name search against existing lookup layers first (reuse the resolver in `src/services/products/`), matching on brand + normalised name, and only accepting a candidate above a similarity threshold.
  - Web fallback: Firecrawl `search` (brand + product + "ingredients"), then `scrape` with the `json` format on the best 1–2 results to extract product name, ingredient list, nutrition per 100 g and image URL. Prompt requires verbatim ingredients and per-100 g values only, nulls otherwise.
  - Returns a `Product` shaped exactly as `label.functions.ts` does, with `source: "web_lookup"` and the source URL kept for display.
- Results are shown through the existing `ProductScoreView`, so scoring, additives and the food/cosmetic split are unchanged.
- A confirmed web match is written to `products` (and the data layer via `ingestProductRecord`) with provenance `web_lookup` and field sources per field, so later scans of the same barcode are instant. Unconfirmed/low-confidence results are not saved.
- UI: extend `src/components/nura/personal-label-scan.tsx` (or a sibling `front-photo-identify.tsx`) with the new capture card placed above the existing "Read it off the pack" card.
- Firecrawl connector needs to be linked before the web fallback can run; the code checks for the key and quietly skips the web step when it's absent, so nothing breaks in the meantime.

## Out of scope

- No changes to scoring, bands or the product page layout.
- No image-similarity search; identification is text read off the pack, then a name search.
