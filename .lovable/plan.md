# Better scan rows: short titles, real photos, score and dot

Recent scans (dashboard) and history currently show the long stored product name, sometimes no photo, and no score. Each row will show the same short title as the product page, a photo whenever one exists anywhere in our data, and the Sláinte Score with its band colour dot.

## What changes

1. **Correct titles** — rows use the same shortening helper the product page uses, so "Duneen Greek style 0% fat natural Irish yogurt milk" reads "Duneen Greek style yogurt". Brand is no longer repeated on a second line when it is already in the title.
2. **Never miss a photo** — for each scan we look for an image in this order: the image stored on the scan, the cached product record, then the richer product record (front-of-pack photo). Only if all three are empty does the row fall back to today's "no photo on file" tile.
3. **Score and dot** — each row shows the score out of 100 and a dot in the band colour (green Excellent, yellow Good, orange Poor, red Bad), computed with the existing scoring engine from the cached product data. Products without enough nutrition data show a neutral dash instead of a guessed score, exactly like the product page does.

Sorting, delete buttons, dates and navigation stay as they are. No change to how scores are calculated.

## Technical notes

- `listScans` in `src/services/products/products.functions.ts`: batch-fetch cached rows for all scanned barcodes (`products`: name, brand, image_url, nutriments, additives, ingredients_text, nova_group, source; plus `nura_products.product_image_url`/`product_image_small_url` as the last image fallback). For each scan, rebuild a `Product` shape and run `calculateFoodScore` when nutrition exists, returning `score` and `band` on the record.
- `ScanRecord` in `src/services/products/types.ts` gains optional `score?: number` and `band?: ScoreBand`.
- `src/components/nura/scan-list.tsx`: title via `shortProductName({ name, brand })`; drop the separate brand line when the short title already contains the brand; render score plus a dot using `bandFor(score).fill` from `src/services/score/thresholds.ts`, matching the dot colours used elsewhere.
- Image fallbacks resolve server-side so the client keeps one field; `ProductImage` behaviour is unchanged.
