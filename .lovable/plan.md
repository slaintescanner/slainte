# Hide the search step, and let photo finds be saved

Two fixes to the "we don't have this product" path.

## 1. The search becomes invisible

Today, when a scan misses, the page announces a second step: a spinner headed "Looking this up…" with copy saying the barcode isn't in the usual databases so Sláinte is searching the web. That tells the person the app failed before it has finished trying.

Instead:

- The extra search runs while the scanner still says "Finding your product…", before the person leaves the camera. Found, and they land straight on the score. Not found, and they land on the "we don't have this yet" screen with the photo options.
- If someone opens a product link directly, the same search runs behind a single plain "Checking this product" spinner — no wording about databases, the web, or a search failing.
- The search gets a time limit (about 8 seconds) so a slow web lookup can never leave the person waiting; if it runs out, the photo options appear.
- The "we don't have this product yet" wording drops the mention of a web search that found nothing.

## 2. A photo find can be saved

Two photo paths exist and neither ends in something the person keeps.

**Front-of-pack photo.** When Sláinte identifies the pack, the result shows inside the not-found page and nothing lands in scan history. Add a clear primary button, "Save this product", under the result. Pressing it records the scan and turns the page into the normal product page for that barcode, so it shows in history and opens instantly next time. "Not this one?" stays for a wrong match.

**Ingredients-panel photo.** This one is read and scored but deliberately never stored. Add the same "Save this product" button: it saves the name, brand, ingredients and any printed per-100 g values against that barcode, marked as read from a photo, and records the scan. Until it is pressed, behaviour is unchanged — the reading stays private to that person.

After saving, a short line confirms "Saved to your scans." Nothing is invented in either path: only values read off the pack or returned by a source are stored, and a photo with no ingredient list still cannot be saved as a scored product.

## Technical notes

- `src/routes/product.$barcode.tsx` — `AddProduct`: replace the descriptive pending block with a neutral spinner; drop the web-search sentence from the miss copy; keep `lookupByBarcode` + invalidate on success.
- `src/routes/scan.tsx` — on `reason === "not_found"`, call `lookupByBarcode` (raced against an ~8s timeout) while the scanner state stays `looking_up`; on success `saveScan` then navigate; on miss navigate as today.
- `src/components/nura/front-photo-identify.tsx` — add a save action calling `saveScan` for the barcode (the row is already upserted by `identifyFromPhoto`), then invalidate `["product", barcode]` so the route re-renders as the real product page.
- `src/services/products/products.functions.ts` — extend `submitSchema`/`submitProduct` with optional `imageUrl`, optional per-100 g `nutriments`, and an optional `source` of `community` or `label_photo`, writing them into the `products` row.
- `src/components/nura/personal-label-scan.tsx` — add the save action: `submitProduct` with the label's fields and `source: "label_photo"`, then `saveScan`, then invalidate the product query.
- No schema change; `products.nutriments` and `source` already carry what is needed.
