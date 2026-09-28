# Better swaps: the recommendation engine

## My recommendation on placement

Use a split, not a full paywall:

- **Everyone (free)** sees **one** better-scoring swap on a product page when the product scores Poor or Bad. This is the moment people care most, and it shows what Sláinte+ does.
- **Sláinte+ members** see the full list of up to five swaps on every product, each with its reasons ("7 g less sugar per 100 g", "no sweeteners"). They also get a new **Swaps** page in Sláinte+ that goes through their own lowest-scoring scans and suggests a better option for each.

This keeps the free app useful and honest, and makes swaps the clearest reason to join. The AI assistant can later build on the same engine ("Swap my lowest-scoring snacks").

## How swaps are chosen

Only products that are genuinely comparable qualify, with no guessing:

1. **Same kind of product.** Each product is matched to one of the 138 swap categories already set up (Greek yoghurt, breakfast cereals, bread, crisps, protein bars and so on). Food is only ever compared with the same kind of food, and personal care with personal care.
2. **Clearly better.** A swap must score at least 8 points higher, and must not be worse on the main thing people buy that product for (for example, a protein bar swap can't have much less protein).
3. **Scored by Sláinte.** Every score comes from the same scoring the app already uses, never typed in.
4. **Irish and UK products first.** Barcodes from Ireland and the UK are ranked above imports.
5. **Plain reasons.** The top two or three real differences are listed, using the 13 wording templates already set up.
6. **Nothing faked.** If there's no real match, the page says "No better match in our catalogue yet" and shows no filler.

## What gets built

- A one-off pass over the 20,135 products that sorts each into a swap category, works out its score and saves it ready for fast lookups. It re-runs whenever the catalogue grows.
- Swaps are worked out when a product is opened and saved for next time, so they're quick after the first look.
- A "Better swap" card on the product page: one for everyone, the full list for members, and a "See all swaps with Sláinte+" button for everyone else.
- A Swaps page at Sláinte+ → Swaps, with a new tile on the members home page.
- The public Recommendations page is updated so it describes what really happens, with no sales button, in line with the Journal style.

## Not included

- Prices and which shop stocks a product. The fields exist but there's no real data yet, so they stay hidden until we have some.
- AI-written reasons. Reasons are written by fixed rules so they're always accurate.

## Technical details

- **Engine:** `src/services/recommend/` with `categorise.ts` (keyword/exclude matching against `recommendation_categories`, food vs non-food guard via existing `classifyCategory`), `candidates.ts` (same category, score delta ≥ `recommendation_settings.min_score_delta` or 8, purpose rules from `recommendation_rules`), `reasons.ts` (deltas → `recommendation_reason_templates`).
- **Backfill:** a script upserts `recommendation_products` (+ nutrition/ingredient rows) from `products` via the service role, with the score from `calculateFoodScore`/`calculateCosmeticScore`, `irish_available` from the 539/50 barcode prefixes, and `data_confidence` from completeness. It skips thin rows.
- **Server fn:** `getSwaps({ barcode })` is public and uses admin reads inside the handler. It returns 1 swap, plus the full list only when the bearer belongs to a member or admin, checked server-side via own `user_roles`/`subscriptions` rows. Results are cached in `product_recommendations` with `recommendation_algorithm_version`.
- **Members fn:** `getMySwaps` (requireSupabaseAuth + member/admin check) returns the best swap for each of the user's 10 lowest-scoring scans.
- **Routes:** a card component in `product.$barcode.tsx`, the new `src/routes/_authenticated/plus.swaps.tsx`, a `PREMIUM_FEATURES` entry marked ready, and a copy refresh of `recommendations.tsx`.
- **Checks:** swap quality on known pairs (breaded vs plain chicken, sugary vs plain yoghurt, body wash vs body wash), no cross-category swaps, and non-food never swapped with food. A Playwright check covers the free and member views.
