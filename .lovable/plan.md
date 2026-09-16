# Why the scanner is slow, and how to make it fast

## What I found

I traced a lookup end to end. The database is part of it, but not the main part.

1. **Almost nothing is stored locally.** Our own product table holds **122 products**. So nearly every scan is a cold lookup that goes out to the open food databases live.
2. **Nothing has a time limit.** Not one outside request has a timeout. If a source is slow or hangs, the scan waits forever with no answer.
3. **A miss is punishingly slow.** When a barcode is not found, we try up to 3 barcode variants across 3 different catalogues, each with up to 2 API versions, one after another. That is up to a dozen requests before we even start on the extra sources (US food data, supplement labels, keyword search). All one at a time.
4. **Even a product we already have can be slow.** On a stored product we can fire the *whole* outside lookup up to three more times in one request (stale refresh, "thin record" top-up, extra-detail backfill). The thin-record top-up retriggers on every single scan of any product missing a brand or ingredient list, forever, because the outside source never has it either.
5. **The US food source has no key**, so it runs on a shared demo key that gets throttled fast. Those calls stall and fail.
6. **Photo search is offline.** The front-of-pack photo lookup and label reading both need the AI credits, which are used up. That is why the image search returned nothing.

Open Food Facts itself answers in under a tenth of a second when I call it directly, so the sources are not the bottleneck. Our own request chain is.

## The fix, in order of impact

**1. Answer instantly from our own data, refresh in the background**
If we have the product stored, return it immediately, always. Any refreshing or topping up happens after the answer is sent, never in front of the person waiting. A stored product becomes a sub-second result.

**2. Put a hard time limit on everything**
Every outside call gets its own short limit (about 2.5 seconds) and the whole lookup gets an overall budget (about 6 seconds). Past that we stop and show the honest "we do not have this one" screen with the photo option, instead of spinning.

**3. Ask the sources at the same time, not one after another**
Fire the food, general-products and personal-care catalogues together and take the first real hit. Drop the barcode-variant loop down to the one documented variant. This turns a dozen sequential calls into one round trip.

**4. Stop the pointless repeat lookups**
Remember when we last tried to fill a gap on a product, and do not try again for a set period. Record a not-found barcode too, so a second scan of the same unknown pack answers instantly instead of repeating the full search.

**5. Grow the database properly**
Bulk-load the Irish and UK products from the open food database into our own table in one go (tens of thousands of products, matched on the country and retailer tags), so the common weekly shop is a local hit rather than a live lookup. Refresh on a schedule in the background.

**6. Photo lookup**
It cannot work until the AI credits are topped up. Once they are, it works again with no code change. Until then the scanner should say plainly that photo search is unavailable rather than failing silently.

## Technical notes

- Wrap all outside `fetch` calls in an `AbortSignal.timeout`; add a per-lookup deadline in `resolveProduct`.
- `getProductByBarcode`: return the cached row before any refresh work; move stale refresh, thin-row refresh and layer backfill behind a `waitUntil`-style background path or a separate explicit refresh call.
- `lookupProductRaw`: `Promise.any` across the three hosts, v2 only for the non-food hosts, single variant set from `gtinVariants`.
- New small table for lookup attempts (barcode, last_attempt_at, outcome) to suppress repeat cold misses and repeat gap-filling.
- Request a `USDA_FDC_API_KEY` secret so the US source stops running on the throttled demo key, or drop that source from the hot path and leave it to background enrichment.
- Bulk import: Open Food Facts country export filtered to Ireland and the United Kingdom, loaded into `products` and `nura_products` via a batched import job.

## What I would do first

Steps 1 to 4 alone should take a normal scan from many seconds to well under one, and are all in our own code. The bulk import (step 5) is the bigger job and I would do it straight after.
