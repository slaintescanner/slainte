<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Sláinte+ features live under src/routes/_authenticated/plus.*, wrapped in MembersOnly (display gate); member-only data server functions must also check membership server-side (isMemberOrAdmin in swaps.server.ts, or the subscriptions check in insights.functions.ts), because the UI gate alone does not protect data.
- Swap engine: pure logic in src/services/recommend/engine.ts, DB access in swaps.server.ts, RPC in src/utils/swaps.functions.ts; profiles precomputed into recommendation_products by `bun scripts/backfill-recommendations.ts` (re-run after catalogue growth) — keeps swaps fast and scored by the same code as product pages.
- products/crispCategory.ts shares snack detection before meat flavours to prevent deli swaps. Irish swap priority uses isIrishProduct, not barcode origin; reviewed pairs require a higher score and shelf rules. Version snapshots when ranking changes to isolate old picks.
- Product eligibility is shared through products/petFood.ts at source mapping, cache lookup, submission, rich ingestion and swap profiling; food swap profiles use meetsFoodMinimumData so suggestions cannot bypass the product-page scoring gate.
- scripts/audit-catalogue.ts consumes a complete JSON export from Cloud read tools and runs the existing scoring paths locally without modifying labels; report scorable separately from independently verified label quality.
- Supplements (capsules, tablets, softgels, gummies) score via src/services/score/supplementScore.ts, checked after cosmetics and before food; bars/shakes with a real nutrition panel stay on food — supplements rarely declare per 100 g nutrition.
- Electrolyte mix detection lives in the browser-safe score module and enters the shared supplement scorer before food-format exclusions, so product pages, history, insights and swap profiles use one formulation result without moving ordinary waters or protein powders off food scoring.
- /methodology switches content with the `?category=food|cosmetics|supplements` search param (src/components/nura/methodology-tabs.tsx); product pages deep-link to their tab, and worked examples are computed live from real labels so copy cannot drift from the code.
- Daily Journal articles use dedicated leaf routes and the shared article components, with dates, sources and related reading in JOURNAL; keep the daily run before the reference batch so new daily posts remain prominent.
- Journal publication dates follow the editorial schedule independently of review dates; central JOURNAL metadata drives visible and structured dates so label provenance is preserved when scheduling changes.
- Journal product-score examples keep verified label data and provenance in browser-safe modules and calculate through the existing engine with its minimum-data gate; this prevents editorial scores drifting from product scoring.
- Journal follow-on packs extend DAILY from browser-safe article data, and targeted additions transform the original article record in place; this preserves established URLs, ordering and shared rendering without rewriting older content.
- Journal supporting comparisons use optional visual blocks in the shared renderer; catalogue-matched follow-on scorecards remain isolated and omit conflicting label records so editorial additions do not alter scanner behavior.
- Journal label-verified examples may score without a catalogue barcode; show product links only for matched barcodes, and retain undeclared nutrients and source bounds explicitly to avoid invented identities or measurements.
- Score panels (ScoreHero, CosmeticScoreHero, WhatsInside) lay out with container queries, not viewport breakpoints, because they render both full-width on product pages and inside narrow comparison cards.
- Decorative illustrations ship as WebP downsized to about 3x their displayed size; full-resolution PNG sources made phone pages download megabytes on slow connections.
- The product-page macro strip (src/services/score/macros.ts) is display only and reads declared pack figures, hiding impossible values instead of deriving them, so it can never alter or contradict the Sláinte Score. Pack serving text lives in nutriments.servingSize (display only); bars open per serving so the strip and What's inside show the whole bar.
- The _authenticated gate, useSession and useMembership read the stored session with getSession, not getUser: avoids an auth round trip per page and stops weak mobile signal bouncing signed-in users to /auth; server functions still verify the bearer.
- Drinks (isDrinkProduct in src/services/score/macros.ts) never get the per-serving switch: they show the whole can or bottle in ml when the pack states one, else per 100 ml, because grams and a toggle misread liquids.
- Protein calculator ranges, rounding and the worked 120 g day live in src/lib/protein-calculator.ts and feed the page, tables and tests; it runs in the browser and analytics never receive body weight, so the numbers stay consistent and private.
- Irish seafood badges use verified exact brand matches in isIrishProduct, never barcode prefixes, so unrelated brands cannot inherit one.
- ScanList uses the shared Irish brand helper and badge for both history and recent scans, so saved scans show the same origin marker as product pages.
- Advent calendars and selection boxes match SWEET_BAKERY_PATTERN, and isConfectionery (nutrientPanel.ts) withholds the protein badge from sweets and chocolate, so festive packs never earn clean-label headroom or a health halo.
- The reviewed festive-pack trial uses a barcode-scoped density ceiling inside the shared food scorer, retaining existing palm-free lifts; this keeps product pages, history and swap calculations consistent without changing other sweets.
- The green "Palm oil free" badge shows when the pack claims it, or when the label has no palm and the food is palm-prone (PALM_PRONE in src/services/score/summary.ts); "Contains palm oil" shows on any food, so staples like yogurt or fish never get a meaningless badge.
- Unknown-barcode photo flow: the front photo's name, brand and stored pack photo (private pack-photos bucket, long-lived signed URL, since public buckets are blocked) carry into the label photo, which saves immediately and refreshes the product query so the scored page replaces the miss screen without a rescan.
- Reviewed label handoffs retain browser-safe source fixtures and tests, and batch history imports use a stable handoff note per user and barcode for repeat-safe writes; this preserves label provenance and avoids duplicate imported scans.
- Whole-food treats (src/services/score/wholeFoodTreat.ts) replace the dense-confectionery cap with a Good-band panel formula for additive-free, nut-led sweets; strict ingredient checks keep industrial bars on the Bad cap.
- Refresh product data never overwrites rows with source community, label_photo or brand_published; verified labels must survive external scrapes.
- Artisan butter confectionery and whole-vegetable crisp rules live in src/services/score/wholeFoodTreat.ts beside the whole-food treat rule; strict ingredient checks keep industrial products on their caps.
- Every scored food shows one summary sentence under the score (summaryFor in src/services/score/productSummary.ts): curated barcode copy wins, otherwise it is written from that product's own label. No context chips are rendered under scores; display only, the score never changes.
- Verified maker profiles are browser-safe and shared by Irish badges and energy-product hooks; hooks use leading declared ingredients and never infer origin from retailer domains or alter scores.
- Products first added to the catalogue after DYNAMIC_COPY_FROM (src/services/score/dynamicCopy.ts) get a label-driven one-liner; older rows switch over only when re-scanned (products.last_scanned_at, stamped by recordScan), because the owner wants scans to refresh copy without a catalogue-wide rewrite. The summary sentence under the score is written for every scored product whatever its date. Curated barcode copy always wins.
- Sugar tiers (src/services/score/sugarTiers.ts) sort label sugar into intrinsic, free and refined; only the dried-fruit fibre offset (fibre above 6 g, no refined sugar, honey allowed; scores half the sugar) changes the sugar fed to Nutri-Score, so caps and other paths still apply.
- Whole-food signals (score/wholeFoodSignals.ts) only explain and tag rows, except fresh dairy fat (DAIRY_FAT_SAT_SHARE), so they cannot inflate scores.
- Irish badge also accepts pack production statements or Republic county addresses (hasIrishOriginStatement); flavour words never count, so imports stay unbadged.
- Product social metadata resolves uploaded photo paths to the public site origin through productShareImage and preserves HTTPS source URLs, so crawlers use the same photo as the product page.
- Festive Bad tiers (src/services/score/festiveBadTiers.ts) are a barcode-scoped trial applied after the bakery ceiling, so only owner-reviewed packs move inside the Bad band.
- Artificial sweeteners found only inside a compound ingredient's brackets take half the sweetener penalty (foodScore.ts), and the dried-fruit fibre offset starts above 5 g; caps still apply, so trace sweeteners in bought-in components don't sink whole-food bars.
- Reviewed Irish craft chocolate scores are a barcode-scoped floor in src/services/score/irishChocolateTiers.ts applied at the end of the food scorer; owner-reviewed, never lowers a score, other chocolate keeps its ceiling.
- The contact form is open to everyone and submits through submitContact (src/utils/contact.functions.ts), which stores the row with server credentials and then emails the fixed owner template; the stored copy survives a failed send.
- Alcohol brands with no category word (e.g. Baileys) go in ALCOHOL_BRAND_PATTERN so they take the alcohol cap; owner-reviewed exceptions lift above it only via barcode floors in irishChocolateTiers.ts.
- Verified flavour title exceptions belong in shortProductName keyed by barcode, and scan cards pass that identity, so title shortening cannot remove meaningful flavour words.
- `archive/` holds unused files outside `src` so they never build; keeps the repo clean.

## Kaizen cleanup quality gate (owner requirement)

- Preserve anything whose removal confidence is below A−. Grade safe removal, not aesthetic quality, age or file count.
- Triple-check every candidate or coherent dependency group: (1) complete reference and usage checks, including aliases, generated routes, CSS/assets, dynamic imports and historical/tool-managed consumers; (2) dependency/peer, lockfile, build tooling and Lovable compatibility checks; (3) successful baseline and candidate-removal install, tests, lint, build and applicable preview/device smoke checks.
- A− requires all relevant gates to pass with no unresolved material risk. B means plausible redundancy but incomplete validation; C or lower means unresolved or unsafe. Keep all B/C/D/F candidates in place. Never approve removal from an empty search result alone.
- Work on the cleanup branch, use small reversible commits, preserve published history, and update package.json and bun.lock together only after verification. Never run production writes, deployments, migrations or ingestion merely to test.
- Do not weaken assertions, change scores, disable lint rules or hide existing failures to reach a passing grade. Document and investigate baseline issues separately before removal.
- Run `node scripts/audit-repository.mjs` for the read-only static inventory. See [audit results](docs/engineering/cleanup-audit-results-2026-12-08.md) and [cleanup procedure](docs/engineering/cleanup-audit.md).
