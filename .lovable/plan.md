# Hard test run: obscure products through the web lookup, into your history

Goal: prove the front-of-pack/web lookup on genuinely awkward products, then leave the results sitting in your scan history so you can look at them on your phone.

## Test set (deliberately hard)

Chosen so the ordinary databases come up empty and the web step has to do the work:

1. An Irish own-brand grocery item (e.g. Dunnes/SuperValu own label) — no global database entry.
2. An imported skincare or serum with an INCI-only back label — cosmetic path.
3. A supplement in tablet/capsule form — nutrition panel rarely printed per 100 g.
4. A UK/Irish bakery or snack line with a recent recipe change — stale or missing data.
5. A drink with sweeteners — checks the sweetener penalty and additive detail.
6. One deliberate near-miss (a barcode with no honest source anywhere) to confirm Sláinte says "we couldn't find it" instead of inventing anything.

## How each one is tested

For every product: run the same path the app runs — read the name, search the food databases, then the open web — and record what came back: name, brand, ingredients, per-100 g nutrition, image, source page, score and band.

Anything that returns without a real ingredient list is reported as a miss, not padded out.

## Then into your history

Each product that resolves honestly is written as a scan on your account (the account with your existing scans), so it appears in Recent scans and History with its short name, photo, score and coloured dot. Nothing is faked: a scan row is only added when the product page itself is real.

## What you get back

A short table in chat: product, what the databases had, what the web found, final score/band, and the source page for each. Plus a plain note on any that failed and why.

## Technical notes

- Drives `identifyFromPhoto`-equivalent steps via `src/services/products/webIdentify.server.ts` (`findProductOnWeb`) and `src/services/products/sources/offSearch.ts`, then scores with `calculateFoodScore` / `calculateCosmeticScore`.
- Resolved products are cached in `products` with `source: "web_lookup"` and per-field provenance, same as the live flow.
- Scan rows are inserted into `public.scans` for your user id (barcode, product_name, brand, image_url) — the same shape `products.functions.ts` writes.
- Front-of-pack vision is currently returning a 400 on the image payload in the Responses API call; this run tests the name→database→web chain directly and fixes that image payload if the photo entry point is also to be verified.
- No scoring, layout or copy changes.
