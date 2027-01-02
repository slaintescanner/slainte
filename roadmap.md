# Security fixes (31 Dec)

- [x] Fixed in code and tested: checkout never joins a buyer to a payment profile by email; an open swaps request saves nothing; walk details need walking access; walk photo addresses last 10 minutes; pack photos are size limited; scan scores and times, list dates and workout completion times are pinned in the database (checked with a write that was undone).
- [x] Second step, applied after publishing: signed-in people can no longer read, add or change `workout_entries` or `member_targets` directly (they keep delete, with sight of the row reference only), cannot add to `assistant_messages`, and cannot set or clear `profiles.welcome_email_sent_at`. Checked with writes acting as a signed-in person that were undone; not tried from the live site or a phone.
- [ ] Owner's decision: members' pack photos and typed products change the shared product details straight away (three findings). Either keep that, or make changes to a product already on file wait for the owner's approval.
- [ ] Owner's decision: the welcome email goes to an address nobody has confirmed. Either confirm emails at sign-up, or send it only to people who signed in with Google.

# Agent 2.0 (owner's brief, opened to all members 2 Jan 2027)

- [x] Audit: the Agent had four tools (SuperValu product search, save list, daily targets, remember), plain text replies and one model. No shop prices or offers are stored anywhere, and only SuperValu product pages are held.
- [x] Phone, admins only: new voice, product lookups with real label figures, and cards under replies: recipe (servings, tick list, steps, figures summed in code), workout (review, swap, remove, approve, pick a day, save to calendar), product comparison. Checked in Quick view on the owner's account with three real questions; not seen on an iPhone.
- [x] Agent review fix: card details now accompany follow-up messages for admins; classic replies stay unchanged. Checked Swap on the owner's existing workout in Quick view: one exercise replaced, the other four retained exactly, and the saved reply displayed on reopening. Regression tests pass.
- [x] Agent menu, admins only: two-line menu icon, centred title, slide-out menu with today's chat, earlier days from real messages, links to existing tools and Settings, and clearing behind a confirmation. Checked in Quick view on the owner's account in light, dark and at 320 wide; not seen on a phone, and a switch between two accounts was only covered by tests.
- [ ] Separate saved conversations with a New chat button: plan given to the owner, waits on his yes (adds a table and API fields, older builds keep one chat).
- [ ] Shop prices, offers, basket totals and savings: left out for now by the owner's choice, until a price source is agreed.
- [ ] Exercise and recipe videos: skipped for now by the owner's choice; workouts and recipes stay text and cards.
- [ ] Website Agent: still the old text-only version; cards not built there yet.
- [ ] Still to build from the brief: answers appearing word by word with a stop button, recent conversations and saved recipes and plans, memory you can view and edit, active workout mode with timers and logging, week view and meal plans on the calendar, reminders and weekly summary, Irish source register, lists for shops other than SuperValu, cost per serving.
- [ ] Opened to every member in the code (owner, 2 Jan 2027). Reaches people after the website is published and a new phone build is installed.

# Current release work

- [x] Android v6 for the private internal test (2 Jan 2027): the three AI uses are off until turned on in Settings, checked on the server with two throwaway accounts (refuse, allow, switch off, no crossover) and in Quick view against the updated server; build number raised to 6, package and blocked permissions unchanged. Not seen on an Android phone.
- [ ] Android v6 reaches testers only after the owner publishes the website (the off-by-default rule lives on the server), presses Build and upload under Publish, Play Store (Android), and releases it on the internal track in Play Console.
- [ ] Owner's decision: whether the website's own label photo reader and Agent also follow the switches (asked 2 Jan 2027; phone only until answered).

- [x] Recipe book review fixes: member-only content reads protected, owner deletion retained, and phone book cleared on sign-out or account changes. Five race-condition tests and Quick view sign-out/re-entry with a failed read pass. Live permissions verified; native phone checks remain unverified.
- [x] Phone app release fixes: quiet Privacy and Terms links on sign-in, Open Settings when the camera is blocked, one short line before photos are read, Open Food Facts credit in Settings, stays signed in without signal, scans made offline are queued and sent later with their own time, sign-out and deletion clear the phone, deletion also removes assistant chats, memories and shopping lists. Agent tab, Ask Sláinte card, Browse Web, Sláinte+ and member tools kept. Checked in Quick view with a throwaway account that was then deleted; not seen on an iPhone.
- [x] Payments made safe in code: checkout only for the signed-in buyer, server decides test or live, known prices only, lifetime capped at 1,000 paid places, no second lifetime purchase, full refunds end the membership, one shared membership rule everywhere. Tests pass; no real or test purchase was made.
- [x] Search puts a brand's own scored products first; a new barcode keeps the serving and allergens from its label photo; privacy page and App Store listing text updated.
- [x] Agent live on phone and website for members: 30 messages a day, list pictures, checked with real questions. Deleted accounts keep only unlinked list products.
- [x] Browse Web: any shop website in the shop browser, scored from the page's own label. Checked in Quick view and through the scoring request; real websites need a phone.
- [x] Offline Scanning: 500 product test pack downloads, scores with no signal and removes itself. Seen by admins only.
- [ ] Offline Scanning full pack: waits on Open Food Facts answering the licence question, then `bun scripts/build-offline-pack.ts` without a number and status `live`.
- [x] iPhone purchase, Restore Purchases, 1,000 cap, refunds: built and unit tested. No purchase has been made.
- [ ] iPhone purchase switched on: waits on the owner's bank and tax details, the 39.99 product `slainte_lifetime` in App Store Connect, and RevenueCat keys (REVENUECAT_SECRET_KEY, REVENUECAT_IOS_PUBLIC_KEY, REVENUECAT_WEBHOOK_SECRET).
- [ ] Website price 39.99 and no new yearly plans: waits on the owner's yes to a live price change; LIFETIME_PRICE and LIFETIME_PRICE_ID change together.
- [x] Walking opened to every Sláinte+ member in the code (owner, 2 Jan 2027); needs the website published.
- [ ] Real iPhone checks: Fill trolley signed in to SuperValu, steps, camera, Google sign-in, Browse Web, no signal scanning.
- [ ] Three older Journal example checks fail (protein yoghurt 60 now 49, rice cakes 75 and 24 now 82 and 64, maltodextrin incomplete-label gate). The owner decides whether the articles or the scores are right.
- [ ] App Store Connect: screenshots, reviewer login, privacy answers, age rating, privacy policy address. Owner's job; listing text is ready in the project.

## Earlier work


- [x] Phone app brought in line with the site: product screen now leads with the score and one-liner, then macros, summary, What's inside (per 100 g, per serving or the whole can), Why this score and one best swap with its points gain; colours match the site in light and are neutral charcoal in dark; Settings has Light, Dark and Phone; scanned products reopen at once from the phone; scan search forgives accents, apostrophes and slipped letters. Checked in Quick view against the updated backend; not seen on a phone. Needs the website published, then a new phone build.
- [ ] Not built from the improvement list: framing guides on the label camera, and an automatic shutter. Offered to the owner.

- [x] Shop scoring review fixes: hold photo fallback until page-text requests drain, read once per page and cancel on navigation; exclude seasoned cuts and cream blends from plain-food inference; remove reassuring filler and explain substantial cosmetic deductions accurately. Regression tests passed. Native shop browsing remains unverified.

- [x] Larger SuperValu bubble coverage check: 365 unique product URLs, 340 page reports, 297 scoring-service successes (81.4%), no scoring-service errors. Replayed actual responses in Quick view: three score bubbles and sheets, plus one unscored bubble. This is not a native phone, speed or all-retailer verification. See .lovable/reviews/shop-bubble-blast.md for failure groups and limits.
- [x] Fix shop-page reading for single-ingredient foods and explicitly declared unitless zeros. All 105 product tests pass; Roma spaghetti's collected page label scores 91. Sampled 104 SuperValu pages: 79 score directly from their collected label, 19 reports have no Ingredients section and six produce no report. This does not test catalogue fallback or prove every retailer scores.
- [ ] Shop browsing on the installed phone remains unverified. Publish the updated website reader; the instant page watcher also requires an installed phone build containing the earlier shop-browser changes.

- [x] Apply Blanco Niño Chilli & Lime's owner-reviewed 57, correct its retailer label and Irish badge, and sync existing scans and swap profile. Preview page and reload show 57 Good; Doritos remains 49 Poor. Twenty-nine focused tests pass; score override and badge need publishing.

- [x] Corrected Frontier Foods Organic Light Coconut Milk barcode 5391524930245 to the supplied SuperValu label, removed the unrelated guar gum record, protected the reviewed label and synced both saved scans at 78 Excellent. Preview and live product pages show zero additives with no stabiliser claim; the full title exception is preview-verified and needs publishing. Five title tests pass.
- [x] Restore the supplied beehiiv signup at the far right with compact footer text; verify the updated email field and Sign Up for Free button.

- [x] Set Ballymaloe Squeezy Mayo to the owner-reviewed 46, made it Hellmann's first Better Swap with the 3.1 g saturated-fat tradeoff visible, synced the catalogue and owner's history, and verified both product pages plus the alternatives page. Twenty focused tests pass; recommendation rank 1 and 8-point gain saved.

- [x] Collected all 31 SuperValu Health & Wellness subcategories: 596 scored labels saved (537 foods, 59 supplements), all collected supplement ingredients rated, 39 focused tests pass, wrong-size/flavour match checks reject safely. Sixteen pages had no usable ingredient list and 61 more lacked a valid scoreable panel.
- [x] Collected all 17 SuperValu Cheese leaf subcategories: 245 scored labels saved after retries; sample pack matching verified. Forty-six listings had no ingredients, 13 pages still failed and nine more lacked a valid scoreable panel.
- [x] Milk, Yogurt, Butter & Eggs: imported 415 new reviewed labels (21 already saved from other aisles). Was: 436 scored labels collected after retries, with four pages still failing; import and product-specific matching checks remain.
- [x] Chilled Food: imported 388 new reviewed labels (57 already saved). Was: 445 scored labels collected after retries, with three pages still failing; import and product-specific matching checks remain.
- [x] Food Cupboard: 3,505 listings read with no failed pages after retries; 2,931 labels passed mapping and score checks, 2,853 newly imported and 78 already saved. Held 105 mapping inconsistencies. No invented barcodes; real camera matching remains unverified.
- [x] Frozen Foods: imported 492 new reviewed labels (10 already saved). Was: 502 scored labels collected, all three category failures and 34 failed label pages recovered; import and product-specific matching checks remain. Eighteen listings have no ingredients and seven more lack a valid scoring panel.
- [x] Drinks: 620 listings read, all page retries recovered; 503 labels passed validation, 500 newly imported and three already saved. Retained beverage classification; contradictory panels held. Real camera matching remains unverified.
- [x] Beauty & Personal Care: 932 listings read, 23 pages still fail; 528 fully rated labels imported after retries. Medicines, accessories, mixed gift sets and damaged labels excluded. Verified ingredient aliases and ratings added; real camera matching remains unverified.
- [x] Baby: imported 201 reviewed labels (155 food, 46 care). Was: all 41 leaf subcategories collected, 376 unique products retained. Retries recovered 42 of 44 failed pages; 201 labels score (155 food, 46 care), with no unrated care ingredients. Medicines, accessories and two damaged retailer ingredient lists remain excluded. Import and scan-matching checks remain.
- [ ] Infant formula: all 37 pages retained separately without scores or page errors, with 36 preparation sections and 35 warning sections. The Aptamil 70 ml starter-pack listing has no extracted preparation section. Owner chose label information without healthier rankings; import remains pending score-free scan handling.
- [x] Household & Cleaning: validated all 767 collected listings and imported 169 reviewed cleaner labels with exact retailer sources and available photos. Database digest matches the validated labels; all 169 score unchanged after catalogue mapping with no unrated entries. Retained 598 exclusions, including ten failed pages and 25 unresolved/damaged disclosures. 143 pack names match uniquely within the batch; 26 ambiguous names reject safely. Matching now reads beyond the first 1,000 labels. Twenty-four focused tests pass; signed-in scanner controls checked.
- [ ] Household actual camera-to-barcode matching remains unverified until real packs are scanned with front photos; no retail barcodes were invented. The matching-limit fix needs publishing.

- [x] Improve automatic food and drink copy with Irish product-use hooks and label context; preserve reviewed copy and food rollout. Mayonnaise and cola pages checked, with 38 and 49 unchanged.
- [x] Improve supplement and cosmetic hooks and add label-based summaries, retaining fragrance guidance and avoiding efficacy promises. Supplement, serum and shampoo pages checked on desktop, supplement also on phone; 28 focused tests pass. Recognised three missing supplement ingredients with no score change. Needs publishing.

- [x] Add the untitled moving Fitness & nutrition brand banner using all ten supplied logos converted to monochrome PNGs; verified animation, hover pause, reduced motion, image loading and desktop/phone layouts with no overflow or page errors.
- [x] Move the Fitness & nutrition brand banner directly under the hero and shrink it to homepage marquee scale (28 px phone, 36 px desktop, edge fade, no border); verified position, loading, motion, hover pause and reduced motion on desktop and phone.
- [x] Add the Fitness & nutrition closing scan invitation with platform, supplement-methodology, scanner and sign-in links; omitted unverified shopper counts and app-store badges, and checked settled desktop/phone layouts, every link and no overflow or page errors.
- [x] Add the Fitness & nutrition FAQ and tools section with five keyboard-accessible answers, working Product Scoring, Better Swaps and Your Insights links, and clear Sláinte+ labels; desktop, phone, keyboard controls and signed-out member gating checked with no overflow or page errors.
- [x] Add the Fitness & nutrition protein-powder ingredient guide with protein sources, sweeteners, texture ingredients and supplement scanner link; checked on desktop and phone with no overflow or page errors.
- [x] Add the Fitness & nutrition whey concentrate versus isolate comparison, including lactose and milk-allergy clarification; responsive table and scanner link checked on desktop and phone with no overflow or page errors.
- [x] Add the Fitness & nutrition three-step choice guide with clean pack photos, Nuvion's reviewed serving panel and linked Fulfil/All Real scores; desktop, phone, all photos, both product pages and scanner button checked with no overflow or page errors.
- [x] Add the Fitness & nutrition insights section from the supplied direction, using the reviewed Nuvion Vanilla serving figures and ingredients; desktop, phone and scanner link checked with no overflow or page errors.
- [x] Create the Fitness & nutrition opening section at /fitness-nutrition from the supplied mockup, with its Scanners & Tools footer link. Desktop and phone appearance, image loading, scanner and calculator links checked; no overflow or page errors.

- [x] Add the sixth additive checker section: five FAQ answers, keyboard controls, existing resource links and methodology link checked on desktop and phone with no overflow or page errors.
- [x] Owner confirmed the existing protein calculator, scanner and nutrition guide as the related resources below the FAQ.

- [x] Add the fifth additive checker section with shared scoring weights; desktop/phone appearance, no overflow and food methodology link checked.

- [x] Add the additive checker three-step section with Tayto and Joe's packs, current calculated scores and working product/scanner links; checked on desktop and phone.
- [x] Add the ingredient-list explanation section from the fourth reference; all five expandable rows, keyboard controls and desktop/phone layouts checked.

- [x] Add nine exact label-based scores to Irish maker cards. Current scanner calculations and all nine badges checked on desktop and phone, with ten cards and no overflow or page errors.
- [x] Nuvion Vanilla’s supplied ingredients and nutrition calculate 64 Good, independently of the Unflavoured exception. Homepage badge visibly checked after its entrance animation on desktop and phone; focused label test passes. No retail barcode was supplied or invented.

- [x] Made the Irish makers cards clickable: eight open their own product score page, each showing the same number as its card. OAC and Nuvion Vanilla stay static until their exact packs are in the catalogue. Checked by clicking a card and on desktop and phone with no overflow or page errors.

- [x] Irish makers homepage showcase: ten supplied packs added after scoring guidance. Desktop and phone checked with all photos loaded, no overflow and a working scanner link.
- [x] Replaced the temporary Irish maker crops with the nine supplied individual photos, optimized and checked on desktop and phone. Flahavan’s retains its existing individual pack image; no photos remain missing.

- [x] Bánór ingredient-first matching: saved all five reviewed INCI labels and official photos for the existing scan/front-photo match flow. Scores remain 92, 88, 91, 92 and 82, all Excellent. Pack names and separately read sizes match in 15 passing scoring/matching tests; no barcodes invented.
- [x] Added the five Bánór products to the owner's history on request with clearly marked internal catalogue references, reviewed ingredients and official photos. Verified exactly one card each, scores 92/88/91/92/82, loaded images and all five product pages in the signed-in preview. Waiting labels remain unlinked for later real barcode scans.
- [ ] Bánór actual camera-to-barcode matching remains unverified until a real pack is scanned with its front photo; internal history references are not retail barcodes.

- [ ] Agent integrations: read-only product lookup, product search and own-scan tools with sign-in approval are built; the approval page only works on the published site, so publish and connect an assistant to confirm the full flow.

- [x] Food Academy follow-up: imported four current label-validated products with real consumer-pack barcodes; all four product pages and photos checked without changing scoring or schema. Fifteen existing tests pass.
- [x] Food Academy follow-up: saved per-producer reconciliation and 23 report-only scores; 52 existing listings, two duplicate recipes, 10 exclusions, 77 held listings and 170 unvalidated earlier leads retained without overwriting catalogue rows.
- [x] Food Academy follow-up: added the four verified imports once to the owner's scan history; all four cards, scores and photos checked in the signed-in mobile preview. Explained the barcode requirement for remaining products.
- [ ] Food Academy remaining imports: blocked pending published consumer-pack barcodes and producer clarification for held labels; the owner has no barcode photos to supply. Never invent identifiers or import conflicting panels.

- [x] Restore the Irish Coffee Irish badge and exact flavour title; verified the product and owner's history on mobile with score 65 unchanged, no overflow or page errors. Fifteen focused tests pass; badge and title display changes need publishing.

- [x] Add a shared one-photo label picker with an optional second photo in both label flows, without manual nutrition fields.
- [x] Allow undeclared salt to score as 0 g only for plain single-ingredient foods, with focused tests and public methodology copy.
- [x] Verify the photo choices and scoring behaviour in the signed-in preview, then commit.

- [x] Added Bánór Hand & Body Milk Wash 250ml with its official bottle photo and full 21-ingredient label. It scores 72 Good with all ingredients rated, four contact sensitizers grouped under the 8-point cap, no high-risk flags, an Irish badge and a maker-specific hook. Added exactly one owner history entry at the top; verified the signed-in history card, loaded photos, product score and contact-sensitizer guidance on mobile. Twenty-two focused tests pass; not published.

- [x] Refined cosmetic scoring: non-high declared fragrance allergens share one 8-point capped deduction, the bottom third of an INCI list weighs 30%, and the ingredient breakdown separates contact sensitizers from systemic health hazards with patch-test guidance. Added Bánór Sheep Milk Hand Cream with its official photo, full 33-ingredient label, Irish badge and 79 Excellent score; verified the signed-in product page, one history entry, loaded history photo and public methodology. Twenty-one focused tests pass; not published.

- [x] Applied the maker's fibre estimate to Melody's Date Me Energy Bar: 7 g per 100 g stored and flagged as estimated, score raised from 53 to 63 Good, summary rewritten. Product page verified in the signed-in preview showing 63, "Good source of fibre (estimated)" and 3.5 g per bar; history card verified at 63. Four label tests pass; needs publishing.

- [x] Replace Melody's estimated nutrition with the supplied table, remove undeclared fibre and recalculate to 53 Good. Saved scan synced without duplicates; opened from signed-in history and verified preview and live product pages show 53, 212 kcal, 5 g sugars and 12.65 g protein per bar. Twenty tests pass. Updated summary needs publishing; declared fibre value requested.

- [x] Replace generic hooks on the seven recent photographed products and improve label-led wording for future scans; all seven product pages and signed-in history verified, eight existing tests pass, scores unchanged. Not published.

- [x] Recognise The Sibly Co as Irish and replace generic energy slogans with maker/label context; verify the product and signed-in history.

- [x] Stop the empty "Watch out for" line on the GetPRO pouch from hiding its additives: the column now shows "Additives and sweeteners, 4 additives declared, including 2 artificial sweeteners" and opening it reveals the E950 and E955 breakdown. Restored the pouch's official 19-ingredient label after an external refresh had overwritten it with Open Food Facts figures. Four sweetener-count tests pass; 100 scoring tests pass; mobile checks on the pouch, Glenisk natural yogurt and chocolate almond clusters.

- [x] Scored GetPRO Forest Fruits Yogurt Pouch 49 Poor with the official 19-ingredient label, supplied pack render and owner-chosen Leaving Cert hook. Added the repeat-safe owner scan and Irish Glenisk 91 Excellent swap; verified the mobile product page, loaded photo, first history card and 42-point swap gain. 105 scoring tests pass; repeat import retained one handoff scan.

- [x] Applied all six supplied Supernature labels to existing records, including exact catalogue-matched covered almonds 5391534340270. All calculate 24 Bad per 100 g. Corrected hazelnut cluster to 17 g in a 34 g pack, preserved unknown fibre and manufacture, recorded allergens and Irish brand status. Repeated the import safely and verified six new history entries, six product pages, Irish badges and the 106 kcal / 3.74 g sugar cluster display. 17 tests pass. Brand recognition needs publishing for the live site.

- [x] Cleaned up six photographed products with short pack-based names, supplied photos and fresh scans at the top of the owner's history. Rated anthocyanins, removed garbled whey text, aligned Bloom with its saved photographed panel and corrected both protein hooks. All six product pages and history checked on mobile with photos loading and unchanged scores 75, 62, 74, 70, 64, 57. No Irish badge inferred; Optimum Nutrition has an Irish parent but is not Irish-origin. Current physical back labels remain unverified; code changes not published.

- [x] Give verified electrolyte mixes formulation scoring, keep normal soft drinks on food scoring, update Thirst catalogue/history/swap scores and verify Irish badges and scores: Orange 76, Lemon-Lime 75, Mixed Berry 74. Product pages, signed-in history and desktop checked; 95 tests pass.
- [x] Correct Citrus Dream scan 5061071620769 to Naughty Boy electrolytes, assess all saved ingredients and verify product/history score 80, Excellent. Existing formula preserved rather than replacing it with the manufacturer's newer representative formula.
- [x] Remove the approved stale Liquid I.V. recommendation barcode 00000437; confirmed no recommendation row remains, with catalogue and history untouched.

- [x] Added Thirst Lemon-Lime, Mixed Berry and Orange with verified 30-stick box barcodes, pack photos, preserved dry labels and explicitly recorded calculations for 6 g in 480 ml water. All three product pages and signed-in history checked at 49, Poor. Fixed E960 stevia-family recognition so the existing sweetened-drink cap applies; ten drink tests pass.

- [x] Added Cassidy's Party Box 450 g (18 x 25 g), barcode 05397136018241, from the four supplied pack photos. Preserved both ingredient lists and exact nutrition panels, using their equal 9-bag average for the 49 Poor score and 25 g serving display. Added the pack photo, declared milk allergen and owner's scan; manual barcode lookup, product page, history, dashboard and swap profile verified at 49 with no browser errors.

- [x] Match the supplied photos to Specially Selected Organic Mexican Honey 350 g. Corrected its name, brand, single ingredient, organic claim, origin and 15 g serving; saved the pack photo and exact nutrition across product, history and richer label records. Verified both pages visibly show 55, Good, with the photo loading.

- [x] Identify the "Aldi This" scan as Specially Selected Irish Vintage Christmas Pudding 800 g. Saved the supplied pack photo and exact per-100 g panel across product, history and richer nutrition records; verified the product page and history visibly show 24, Bad, with the photo loading.

- [x] Fix scoring for every recent scan with both ingredients and the required nutrition values. Complete photographed labels no longer need a saved category, seasoned nuts are not misread as sauces, and Deeper Insights uses the same eligibility rule. Sweet Chilli Pistachios scores 64 with its supplied photo and Berry Infusion scores 74; both product pages and all six eligible recent history rows were checked. The newest "This product" scan has ingredients but an empty nutrition record, so no score was invented.

- [x] Verify and fully score Velvet Cloud natural yogurt (84), Thanks Plants Thai Yellow Curry (79), Goatsbridge trout in olive oil (68) and BiaSol Apple & Cinnamon Oat Bites (74) with current rules; all four added to the owner's history and checked there and on their product pages. Exact retail barcodes and three matching pack photos saved; existing Velvet Cloud nutrition retained, with brand spelling corrected. No experimental scoring boosts applied.

- [x] Apply the approved density-based score spread only to the eleven reviewed festive packs; saved scans and existing swap scores synced, all eleven product pages and signed-in history rows checked, 74 scoring tests pass. Other products and nutrition unchanged.

- [x] Keep recognised Irish fish badges consistent in catalogue results, photo previews, history/dashboard, swaps and insights. Verified all three new Shines scans in the scanning account's history and dashboard, then opened the sardines and confirmed the Irish badge persists. Three brand tests pass and build OK; photo previews and premium cards checked in code, without changing product data or permissions.

- [x] Verify four existing Shines tinned fish scan pages and Goatsbridge trout on mobile; Irish-brand badges and three macros visible, matching tests pass. No nutrition records changed; additional unlisted tins still need exact barcodes and labels.

- [x] Save the carousel handoff as a Markdown file in Files with links to every image
- [x] Make the Irish shamrock visible on the Flahavan's and Glenisk carousel mockups
- [x] Show the Irish shamrock on Irish products in the homepage cards


- [x] Cross-device QA: 17 pages at 320/375/768/1280 with touch and 3G. Fixed score rows overflowing, cramped methodology comparison, tablet slider arrow, small tap targets, cut-off scan names, and multi-megabyte illustrations. Before/after screenshots in Files. Not published.
- [x] Close the gap before Days 38 to 44 so all 44 daily articles follow one consecutive publication schedule; preserve modification dates and strengthen the full-run regression check.

- [x] Add clearly labelled estimated protein-pot comparisons from photographed non-Irish panels and a calculated 176g Caesar wrap serving; verified data and scanner scores unchanged. Seven tests pass and both tables checked in preview without page errors. Exact Irish label verification remains outstanding as noted below.

- [x] Verify Days 38 to 44 against the original Irish retailer pages; correct sourdough nutrition, Irish versus international Kerrygold tubs, exact chicken declaration, wrap serving caveat and juice law. Add 17 label-verified examples alongside two matched barcode cards. Ten tests and all seven public pages checked; no scanner rule changes or publishing.
- [x] Build Days 38 to 44 in preview with seven painted covers and fourteen responsive comparison graphics, corrected chicken figures and sterol cautions, cleaned copy, seven dedicated pages, FAQs and links. Two reviewed catalogue-matched spread cards calculate through the scanner engine; eight tests and desktop/mobile checks pass. Not published.
- [x] Find independent Irish ProActiv Buttery Taste panels: SuperValu 250g and 450g agree on 12g saturated fat per 100g. Correct the article's older dairy-containing recipe and add the current vegan formulation to its table; page and tests checked, not published.
- [ ] Resolve remaining exact labels: photographed Brooklea and Milbona panels were found, but current Irish formulation linkage remains unverified; the exact Tesco Caesar wrap has no usable pack image and retains contradictory weights. Both need readable current Irish physical labels or supplier clarification. Other unmatched barcode links stay omitted; 19 real label-based scores are shown without invented identities.

- [x] Refine the existing no-added-sugar guide using the dedicated expansion, preserve original publication and URL, verify MiWadi ingredients and live dairy scores, eliminate repeated sections, and check metadata, sitemap and contextual links. Current Tesco label refetches blocked; existing reviewed sugar snapshots retained with exact-product caveats. Preview checked, not published.

- [x] Build Days 33 to 37 from the supplied public copy with matching painted covers, source-captioned comparisons, FAQs, links and search metadata. Verified rice cake and Naked/cola examples calculate live; incomplete exact bar and pouch records are not assigned guessed scores.
- [x] Upgrade the existing no-added-sugar guide in place with verified yoghurt score examples, MiWadi sweetener clarification, zero-added-sugar, squash and cereal FAQs, and contextual links.
- [x] Check all six article pages, Journal navigation, working cross-links, cover images, scorecards, consecutive schedule and desktop/mobile rendering. Eight tests pass; no browser errors. Not published.

- [x] Daily blog dates made consecutive from 21 September to 19 October, review dates preserved and visible/structured dates verified; protein bar article confirmed to contain nutrition tables but no scored good/bad pair.

- [x] Catalogue verified at 100,236 unique barcodes after removing two confirmed pet foods; future source/cache/manual imports excluded, full deterministic audit found 95,780 scorable and 4,456 unscored, 2,308 nutrition warnings; 48,480 swap profiles refreshed, 1,675 obsolete profiles removed; authenticated product score and excluded pet lookup checked. Label-by-label verification is not claimed.

- [x] Journal: 15 October honey, sugar and syrup comparison — full draft, three visuals, verified retailer figures with Clarks formulation caveat, Journal ordering, contextual links, metadata and sitemap; article, images, scan/back links and mobile layout checked in preview

- [x] Journal: 13 October sugar guide — full draft, three illustrations, verified guidance and drink labels, Journal ordering, related links, metadata and sitemap; public article, images, scan/back links and mobile layout checked in preview

- [x] Homepage corrections batch (routes /story + /media with redirects, single H1, slainte-apple logo rename, og:image share card, copy/typo fixes, comparison labels, mascot removed, Ireland meta description, Flahavan's Organic Porridge Oats 82 attached to the recommendation card) — done and verified
- [x] Larger product database + faster scanner lookups (time-boxed parallel sources, instant cache answers, ~700 Irish/UK products pre-loaded; continued bulk load pending)
- [x] Non-food coverage: ~1,540 cosmetic + household products loaded (paper/textile "ingredient" rows removed), open_products_facts routed to the ingredient path, household wording and verdicts added, ingredient reference expanded (unrated share 56% -> 22%), repeated findings of one issue no longer multiply the deduction, 11 verified non-food scans added to history
- [x] One-line verdict on every product (rules-based, from each product's own numbers and pack wording; shown on food, cosmetic and household result pages and in scan history; 2% fall back to the generic band line)
- [x] How to use page: premium CTA says "Become a member" and links to /premium
- [x] Added a genuine Irish supermarkets Journal guide covering the major grocery groups, ownership, own labels, origin marks and fair comparisons
- [x] Catalogue grown to 10,513 products (dairy, bakery, meats/potatoes, poultry/frozen/protein, personal care, cleaning), zero duplicate barcodes, every row with a name, brand and ingredient list
- [x] Non-food guardrails: cleaning and personal-care wording plus INCI-list detection run before any food keyword, so shower milks, body butters, coconut milk shampoos, milk baths and cleaning sprays can never take the food path; new shelves for butter, cheese, cream, eggs, potatoes, deli meats, personal care, cleaning and other non-food; all 10,513 stored rows re-checked and corrected
- [x] Added the ultra-processed foods Journal guide with NOVA groups, Irish/EU additive context, live scoring weights, FAQs and two original editorial illustrations
- [x] Added the E numbers Journal guide with Irish/EU label guidance, eight FAQs, live scoring weights and original visual explainers
- [x] Journal: Artificial Sweeteners Explained (/learn/artificial-sweeteners)
- [x] Journal: Are Protein Bars Actually Healthy? (/learn/protein-bars)
- [x] Journal: How to Read an Ingredients List in Ireland (/learn/ingredients-list-ireland)
- [x] Journal: Emulsifiers in Food (/learn/emulsifiers)
- [x] Journal: High Protein Doesn't Always Mean Healthy (/learn/high-protein)
- [x] Sláinte+ members area skeleton (/plus, insights live, assistant + offline shells)
- [x] Better Swaps engine: product-page card (1 free on Poor/Bad, all for members), /plus/swaps, backfill script
- [x] 25-piece pack: 21 new pages built (19 Journal articles + /food-scanner + /food-scanner-ireland) with covers, FAQs, sitemap, Journal cards
- [x] 25-piece pack: 4 UPDATE rewrites folded into existing pages
- [x] Redo 21 batch covers in MSG style
- [x] Fold UPDATE text into 4 existing articles (merge, don't break)
- [x] Verify product figures + Yuka details; add scores where needed

- [x] Journal: 7 October maltodextrin article, visuals, verified sources, daily-run ordering and search metadata

- [x] Maltodextrin article: sports-use sentence and a verified powder example with live score
- [x] Journal: 9 October protein yoghurt article, matching visuals, verified sources, daily-run ordering and links — preview and navigation verified; no unverified product score included
- [x] Journal: 10 October breakfast cereal guide, matching visuals, verified sources, daily-run ordering and links
- [x] Cereal article: two real cereal A/B score displays with verified labels and pack photos
- [x] Journal: 11 October granola vs muesli article, two illustrations, label verification, Journal ordering, metadata and cereal-guide link — checked in preview; Tesco access blocked, alternative Irish listings verified and disclosed
- [x] Day 23 article: /learn/how-much-protein-per-day (not yet published live)
- [x] Day 30 finale: /learn/18-irish-supermarket-foods-scored, 18 live scores, bolognese pair awaiting ingredient lists
- [x] Fixed three scoring faults the owner flagged: mince pies are now capped as a dense sweet bakery item at 24 Bad instead of being treated as an alcoholic drink, Peppermint Bark filed under snacks now takes the chocolate ceiling at 24 Bad, and the Irish Vintage Christmas Pudding now carries its pack's "made in Co. Carlow" statement so the Irish badge shows. Six new tests, 135 scoring tests pass, and the pudding, bark, mince pie and Moser Roth box pages were checked in preview.
- [x] Put Moser Roth Classic Selection and the Specially Selected mince pies at the top of Dylan's scan history, both at 24 Bad with pack photos, and deleted the old October mince pie row so only one remains. Checked in the signed-in history screen.

- [x] Fix meat-flavoured crisp classification and favour verified Irish brands without changing scores. Checked Joe's 60 Good first on Christmas Spiced Ham (53), tortilla tree on the snack shelf, and the signed-in members swap page on mobile. All 214 service tests pass. Eight saved snack profiles corrected; older scores and recommendation snapshots were not cleared or recalculated. Live site not checked; code needs publishing.

- [x] Verified targeted Irish swaps on the Nature Valley Peanut and Chocolate page: All Real and OAC alternate with higher scores and adequate protein. Jo's Nutrition and Sibly checked but excluded for insufficient protein; existing scoring unchanged. Seventeen tests pass; members' swaps page also loads. Needs publishing.

- [x] Added Jo’s Power Slice and Sibly Cacao & Orange to the reviewed Nature Valley alternatives with explicit protein comparisons. See more opens a compact grid of the reviewed brands, no categories. Nine tests pass; signed-in desktop and phone navigation checked. Needs publishing.

- [x] Moved only Nuvion Unflavoured Whey Protein to the owner-reviewed 75 Excellent score; synced its catalogue row, saved scan and swap profile, and verified the product page and one signed-in history card. Full scoring tests pass.

- [x] Phone app (iPhone and Android) first version: scanner, typed barcode, search, product page with score, summary, flagged ingredients, nutrition and Better Swaps, and scans kept on the phone. Checked in Quick view against this workspace's catalogue; camera scanning itself is unverified until run on a phone.
- [x] Phone app reworked to follow the site's signed-in screens: dashboard with recent scans and scan search, Your scans, Better Swaps cards with See more, Sláinte+ members area, Deeper Insights, member swaps and an Account tab with sign-in, sign-out and account deletion. Checked signed out and signed in as the owner in Quick view against this workspace; five membership tests pass. Needs publishing before Quick view and phone installs can load data.
- [ ] Phone app: Google sign-in (App Store review expects Sign in with Apple beside it), buying Sláinte+ in the app (needs App Store and Google Play purchase setup), the assistant and label photos for unknown barcodes. Real camera scanning and a real phone are unchecked.

- [x] Phone launch and sign-in review: retained older phone-only scans alongside account history without uploading them, tied local backups to their account, removed unreachable sign-in prompts. Six focused tests and Quick view launch, forms, saved session, membership, sign-out, legacy scan reload and Undo checks pass. Google completion and real-device/TestFlight launch remain unverified.

- [x] Shop browser: pages with no readable label are looked up by name in the catalogue and Open Food Facts together. On the 68 SuperValu pages that did not score, 8 now score by name and 12 more offer close matches; all 68 now send their name. The new sheet and the phone flow are not checked on a phone or in Quick view (Quick view cannot open shop sites). Needs website publish and a new phone build.

- [x] Shop browser misses fixed: fresh single-ingredient foods score from their nutrition table, a missing saturates row is read from near-zero fat, the page text is always sent, and plain bottled water scores 91. Of the 68 SuperValu misses, 37 now score (334 of 365 overall); the rest show no nutrition table or a table with an impossible figure.

- [x] Shop browser: fresh cream and big raw meat cuts score from the page, shop headings are shortened, personal care explainers say why the score is what it is in everyday words, and a page with its ingredients only in a product photo is scored from the photos. Checked: cream, beef and lamb through the scoring request with typical figures, both Amazon face wash titles, the explainer on a live product page, and the photo reader on the owner's Amazon screenshot (83). Not checked: real Dunnes pages, the photo step on a phone. Needs website publish and a new phone build (photo reading only).

- [x] Live agent for Sláinte+ members (owner confirmed): saved chat, memory of lasting facts, recent scans as context, SuperValu shopping lists from the 6,692 saved SuperValu labels, count badge on My Shops, Open SuperValu button in chat, list panel with Fill trolley in the shop browser; website assistant page live too. Checked: live replies, memory recall and a saved list through the phone routes; chat, badge and list panel in Quick view; website chat and clear. The trolley helper pressed SuperValu's real Add button signed out and stopped at its sign-in prompt.
- [x] App-open intro from the owner's Sláinte handwriting video (animated WebP, once per launch, tap to skip, skipped under Reduce Motion). Seen in Quick view.
- [ ] Not verified: Fill trolley while signed in to SuperValu (how the page confirms an added product is unknown until tried on a phone), and the intro on a real phone. Needs the website published, then a new phone build.

- [x] Agent brain: shopping list replies are the list only and keep every item (scored product, unscored product, or a plain name that opens SuperValu's search); calorie and protein targets worked out by the app; cooking and workout playbooks. Checked with live replies as the owner: the five-lunch list (9 items, 3 scored), adding to a list, a weight loss target, a recipe, two workouts and an under-18 refusal. Test chat removed and the owner's list restored. Needs the website published.
- [ ] Not verified: the list panel's new "Tap to pick one" rows in the shop on a phone or in Quick view (needs a new phone build; older builds show those items as not found but still open the search).

- [x] Agent blurred out on the phone app (owner: "Just blur it out on the app"): the Agent tab shows a blurred sample chat with a Coming soon note and sends nothing; one switch in the agent screen brings it back. Needs a new phone build.

- [x] Tighten shared screenshot labels after review: require matching identifying words in both directions and independently confirm the shop product name. Refuse when the shop identity cannot be confirmed. Focused tests pass; real phone upload remains unverified.

- [x] Walk map: Great Britain (47 English counties, 32 Scottish council areas, 8 Welsh counties) on one map beside Ireland from ONS outlines, tappable close-ups, Land's End to John o' Groats route. Checked in Quick view with sample progress; not on a phone, dark setting not checked. Needs the site published and a new phone build.

- [x] Agent lists for all six shops, grouped by aisle with amounts; Fill trolley hidden; items with no saved page looked up on the web, locked to the shop the list is for (owner, 2 Jan 2027). Checked: live Tesco and Boots lists with a made-up account, the search on Tesco, Dunnes and Aldi, the list screen and shop panel in Quick view. Not checked on a phone or with a real account. Needs the site published and new phone builds.
- [x] Saved chats in the Agent (owner approved, 2 Jan 2027, owner's account only): New chat, named from the first question, pinned and recent order, rename, pin, archive, delete one chat behind a confirmation; original chat untouched and listed first. Applied to the database: three new tables, owner match lock, closed to the apps. Checked: the real server with test chats only (create, send, per-chat day note, shared allowance, 404 for unknown ids, 403 for a non-owner member, another account id finds nothing, direct table access refused, delete removes only that chat, original chat counts unchanged) and the phone preview with stand-in chats in light, dark and 320 wide. Not checked: a real phone, a second real signed-in account. Not published; needs new phone builds.
- [x] Recipes discovery screen (owner's account only, 2 Jan 2027): recipe of the day, popular searches, rows with real counts, search, full filter sheet, Saved with Undo, recipe page, ingredients to a chosen shop's list through the Agent. 24 original recipes, figures from the UK food composition tables, one AI-made picture each in a plain product style that suits light and dark. Checked in the phone preview (light, dark, 320 wide) with stand-in saves, and the real Agent with a made-up account on Dunnes and SuperValu. Not checked on a real phone. Needs publishing and new phone builds.
- [x] Recipes, the Irish links and Colman's Kitchen opened to all members (2 Jan 2027).
- [ ] Move the recipes out of the code into the database before the library grows much past the starter set.
- [ ] Owner approved 2 Jan 2027, then put behind the Agent and Recipes work: private web link for a shopping list (tickable by anyone with it, can be switched off); training calendar Stats open, with steps and one or two video suggestions; clear the phone's copy of the shopping lists at sign-out; lifetime price 39.99 (code still says 39, changes with its live price).

# Flow audit and Irish recipe links (2 Jan)

- [x] Walked every phone screen as signed out, free, member and owner in Quick view (light, dark, 320). Report in .lovable/reviews/mobile-flow-audit.md. Not seen on a phone.
- [x] Fixed: member tools were dead ends for free users (now See Sláinte+); shopping lists stayed in memory between accounts; a list opens in one press; AI switches are full rows; back buttons say Back; calendar Stats opens unfolded; alternatives line leads to Sláinte+.
- [x] 48 Irish recipe links (2 in Colman's Kitchen draft, 46 From Irish kitchens) as link cards on Recipes, owner only, link only rights. Checked in Quick view.
- [ ] Owner's decisions from the audit: a way from a scanned product to a shop or list; the Dashboard row on Account; wording on Sláinte+ for signed-in free users.
- [ ] Linked recipes cannot be saved with the heart yet; full recipe, list and macros wait on each author's written yes.
- [ ] Féilire: playable official YouTube videos (plan given, not built); one licensed CrossFitOS MP4 test waits on the file and licence terms from the owner.
