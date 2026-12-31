# Recommendation rules

- Reviewed Irish protein swaps use irishProteinSwaps.ts and findSwaps. Require eight-point score gain and 80% protein except explicit owner-reviewed moderate-protein snacks; those retain a minimum protein guard and show actual protein comparisons to avoid implying equivalence. Refresh only this pool, never change scores.

- The carousel and /alternatives/$barcode grid share getSwaps and its server-side membership limits, preventing navigation from bypassing access.

- Personal care shelves are refined in code after the keyword match (personalCareShelf in engine.ts): creams split by the body part the name states, a shampoo and body wash in one gets its own shelf, and comparableShelves decides which shelves are searched together, so a hand cream is never offered for a face or body moisturiser. Stored rows keep their shelf, so re-shelve recommendation_products when these rules change.
- In a shop, a qualifying Irish product (isIrishProduct) is ranked ahead of what the shop is known to sell; it still has to pass the shop and score filters, so origin never admits a product.
- A flavour word never places a product: the cheese shelf is skipped for anything with real carbohydrate (cheeseIsOnlyAFlavour in engine.ts), and Walkers range or flavour names count as crisps in crispShelf. After a shelf rule changes, run scripts/reshelve-swap-shelf.ts on that shelf's barcodes, since stored rows keep their old shelf.
- A keyword match is not proof of kind: offShelfKind (engine.ts) reads the kind word in a food's name and is applied at ranking time to the original and to every candidate, so a pie on the butter shelf gets no swaps and is never offered as one, without re-shelving stored rows. For Irish shoppers, foreign-language names and North American barcodes are dropped when any other candidate qualifies; sharedNameWords only orders candidates and stays below the Irish lift.
- My Swaps (mySwaps.server.ts) returns only products that have a swap worth at least MIN_SCORE_GAIN, looking further down the low scorers to fill the list, so the page never shows dead ends.
