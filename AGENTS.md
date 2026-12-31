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
- Sláinte+ features live under src/routes/_authenticated/plus.*, wrapped in MembersOnly (display gate); every access check (web hook, insights, swaps, phone routes) goes through summariseMembership in src/services/entitlement.ts with the build's own payments environment (src/lib/payments-env.ts), and checkout takes the buyer and environment from the server, so the UI gate never protects data and a test purchase never unlocks the live app.
- Swap engine: pure logic in src/services/recommend/engine.ts, DB access in swaps.server.ts, RPC in src/utils/swaps.functions.ts; profiles precomputed into recommendation_products by `bun scripts/backfill-recommendations.ts` (re-run after catalogue growth) — keeps swaps fast and scored by the same code as product pages.
- products/crispCategory.ts shares snack detection before meat flavours to prevent deli swaps. Irish swap priority uses isIrishProduct, not barcode origin; reviewed pairs require a higher score and shelf rules. Version snapshots when ranking changes to isolate old picks.
- Product eligibility is shared through products/petFood.ts at source mapping, cache lookup, submission, rich ingestion and swap profiling; food swap profiles use meetsFoodMinimumData so suggestions cannot bypass the product-page scoring gate.
- scripts/audit-catalogue.ts consumes a complete JSON export from Cloud read tools and runs the existing scoring paths locally without modifying labels; report scorable separately from independently verified label quality.
- Supplements (capsules, tablets, softgels, gummies) score via score/supplementScore.ts, after cosmetics and before food; bars/shakes with a nutrition panel stay on food, as supplements rarely declare per 100 g.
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
- Irish badges use exact brand matches in isIrishProduct (never barcode prefixes), shared by product pages and ScanList, so markers stay consistent.
- Advent calendars and selection boxes match SWEET_BAKERY_PATTERN, and isConfectionery (nutrientPanel.ts) withholds the protein badge from sweets and chocolate, so festive packs never earn clean-label headroom or a health halo.
- The reviewed festive-pack trial uses a barcode-scoped density ceiling inside the shared food scorer, retaining existing palm-free lifts; this keeps product pages, history and swap calculations consistent without changing other sweets.
- The green "Palm oil free" badge shows when the pack claims it, or when the label has no palm and the food is palm-prone (PALM_PRONE in src/services/score/summary.ts); "Contains palm oil" shows on any food, so staples like yogurt or fish never get a meaningless badge.
- Unknown-barcode photo flow: the front photo's name, brand and stored pack photo (private pack-photos bucket, long-lived signed URL, since public buckets are blocked) carry into the label photo, which saves immediately and refreshes the product query so the scored page replaces the miss screen without a rescan.
- Reviewed label handoffs retain browser-safe source fixtures and tests, and batch history imports use a stable handoff note per user and barcode for repeat-safe writes; this preserves label provenance and avoids duplicate imported scans.
- Whole-food treats (src/services/score/wholeFoodTreat.ts) replace the dense-confectionery cap with a Good-band panel formula for additive-free, nut-led sweets; strict ingredient checks keep industrial bars on the Bad cap.
- Artisan butter confectionery and whole-vegetable crisp rules live in src/services/score/wholeFoodTreat.ts beside the whole-food treat rule; strict ingredient checks keep industrial products on their caps.
- Food summary under the score (summaryFor, score/productSummary.ts): curated barcode copy wins, else the AI line saved on the product (products.summary, written once by ensureProductSummary for signed-in viewers, dropped when summaryKey stops matching the label). No template fallback or chips; the owner wants one voice, and scores never change.
- Verified maker profiles are browser-safe and shared by Irish badges and energy-product hooks; hooks use leading declared ingredients and never infer origin from retailer domains or alter scores.
- Rows added after DYNAMIC_COPY_FROM (score/dynamicCopy.ts) get a label-driven one-liner headline; older rows switch when re-scanned (last_scanned_at via recordScan), avoiding a catalogue-wide rewrite.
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
- `archive/`: unused files kept out of the build.
- MCP label submissions stage as reviewed=false; only reviewed rows match on scan, keeping unvetted labels out.
- Verified pack matching reads ordered pages of names and fetches only the unique matching label, so growing imports cannot hide matches or load every ingredient list.
- Headlines stay deterministic in dynamicCopy.ts and oneLiner.ts; the summary writer gets label and score facts only (summaryFacts.ts); keep curated lines, maker hooks and fragrance notes, never change scores or infer origin, safety, efficacy or unlisted ingredients.
- Agent 2.0 replies carry typed cards (src/lib/api-schemas/agent-blocks.ts) built and summed on the server in src/services/assistant/agent2.ts and stored on the message; apps only lay them out, new card types are added and never reshaped, and the route turns it on for admins only until the owner opens it.
