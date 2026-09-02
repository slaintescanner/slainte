# Irish products: brands, retailers and better coverage

Right now a scan of Clonbawn Irish Fresh Milk (barcode 4088600082011) returns only nutrition from the open database: no brand, no store, no ingredients. That barcode prefix is Aldi's own-label range, so Nura can work out the brand and the retailer instead of showing nothing. Nothing Irish exists in the lookup code today, so this adds a small Irish layer without changing the score.

## What changes for you

- Scans of Irish own-label products show the retailer and brand, for example "Clonbawn, Aldi Ireland", instead of a bare product name.
- Product pages get two chips next to the category: the retailer when Nura can tell, and "Irish product" when the barcode or record says so.
- Lookups look at Irish records first, so an Irish pack shows Irish spelling, Irish quantities and the Irish version of the record where one exists.
- When a barcode is unknown everywhere, Nura falls back to a name and brand search rather than going straight to "we haven't seen this one".
- A small seeded catalogue covers common Irish staples (milk, bread, butter, cheese, eggs, a handful of well known Irish brands) so those scans are complete on day one.

Keeping the retailer list lean for now: Aldi and Lidl own-label prefixes plus the Irish country prefix. More grocers can be added later by appending to one list.

## Build steps

1. **Irish reference data** (`src/services/products/irish/irishCatalogue.ts`)
   - Barcode prefix table: GS1 Ireland (539), Aldi own-label (4088600, 4099100), Lidl own-label (4056489, 20 in-store ranges), each mapped to a retailer name and an "Irish" flag.
   - Brand dictionary of Irish own-label and Irish brand names (Clonbawn, Ballycastle, Specially Selected, Simply Better, Signature Tastes, Avonmore, Kerrygold, Denny, Brennans, Flahavan's, Glenisk, Barry's Tea and similar), each with its retailer or owner.
   - `identifyIrish(barcode, name, brand)` returns `{ irish, retailer, brand }` using the prefix first, then a name match. Pure functions, no network.

2. **Seeded Irish staples** (migration)
   - New table `nura_irish_products` (barcode, product name, brand, retailer, category, ingredients text, per 100 g nutrition, quantity, source note), public read for anon and authenticated, service role write, with the usual grants and RLS.
   - Literal inserts for a first set of Irish staples including this Clonbawn milk, so the rows exist as soon as the migration runs.

3. **Irish first resolution** (`src/services/products/sources/resolver.ts`)
   - Order becomes: seeded Irish catalogue, then the open food database with Irish locale, then USDA, then the NIH supplement database, merging gap by gap as it already does.
   - New source keys `nura_irish` and `off_search`, wired into the source name and licence maps so provenance keeps working.
   - Brand and retailer worked out by `identifyIrish` are filled only when the record has none, recorded as `nura_irish` in the field sources.

4. **Name and brand fallback** (`src/services/products/sources/offSearch.ts`)
   - When no source has the barcode, search the open database restricted to Ireland by brand plus name terms, take a confident single match only, and record it as `off_search`.
   - No match still lands on the existing "Snap the label" flow.

5. **Chips on the page** (`src/routes/product.$barcode.tsx`, `src/services/products/types.ts`, `src/services/products/ingest.server.ts`)
   - Carry `retailer` and `irish` through the product data layer.
   - Render them as chips beside the category, and list "Brand: worked out by Nura from the barcode" in the existing per field source list so nothing looks invented.

6. **Verify**
   - Re-scan 4088600082011 and confirm brand Clonbawn, retailer Aldi Ireland, the Irish chip and a full record.
   - Re-check a non Irish barcode (Nutella, Doritos) to confirm nothing regressed, then read the build log.

## Technical notes

- The prefix table is data, not logic: adding SuperValu, Dunnes, Tesco IE, Centra or Spar later is one entry each.
- Seeded rows are literal inserts in the migration, never written at page load.
- No score change: this only fills identity and record fields, so the Nura Score for milk stays where it is.
- Retailer and Irish flags are always attributed, so an inferred brand can never be mistaken for a label reading.
