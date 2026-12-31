# Recommendation rules

- Reviewed Irish protein swaps use irishProteinSwaps.ts and findSwaps. Require eight-point score gain and 80% protein except explicit owner-reviewed moderate-protein snacks; those retain a minimum protein guard and show actual protein comparisons to avoid implying equivalence. Refresh only this pool, never change scores.

- The carousel and /alternatives/$barcode grid share getSwaps and its server-side membership limits, preventing navigation from bypassing access.

- Personal care shelves are refined in code after the keyword match (personalCareShelf in engine.ts): creams split by the body part the name states, a shampoo and body wash in one gets its own shelf, and comparableShelves decides which shelves are searched together, so a hand cream is never offered for a face or body moisturiser. Stored rows keep their shelf, so re-shelve recommendation_products when these rules change.
- In a shop, a qualifying Irish product (isIrishProduct) is ranked ahead of what the shop is known to sell; it still has to pass the shop and score filters, so origin never admits a product.
- A flavour word never places a product: the cheese shelf is skipped for anything with real carbohydrate (cheeseIsOnlyAFlavour in engine.ts), and Walkers range or flavour names count as crisps in crispShelf. After a shelf rule changes, run scripts/reshelve-swap-shelf.ts on that shelf's barcodes, since stored rows keep their old shelf.
