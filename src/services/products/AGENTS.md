# Product label evidence

- Keep reviewed label fixtures with their source links and separate source product IDs from retail barcodes, so imports never invent a scannable identity.
- Reviewed waiting labels use actual front-pack names and the separately read pack size; normalize equivalent units before matching, so different pack sizes never share a guessed barcode.
- Homepage label-only examples calculate through the existing scorer and its minimum-data gate without a retail barcode, so flavour variants cannot inherit barcode-specific review floors.
- Label protection lives in protectedSources.ts: photo saves promote rows to label_photo, refresh skips protected rows and thinner fresh reads, and every products writer checks it, so verified labels survive external scrapes.
- Shop pages with a nutrition table and no ingredient list score only when shopPlainFood.ts names the single ingredient from a strict end-of-name match; this keeps the shared scoring gate intact for mixed or flavoured foods.
- Headings for products scored from a shop page go through shopTitle.ts (display only); scoring and matching keep the shop's full name, so shortening can never change a score or a match.
- Label photos on shop pages are read in shopImageLabel.server.ts from addresses filtered by shopImages.ts; the model's provider fetches them, the server never does, and only printed text is copied, so no address a caller sends is fetched from our server and nothing is guessed.
- A product scored on request and added to a person's history is a scan: stamp `last_scanned_at` on its row as `recordScan` does, so an older row gets the label-led copy (`usesDynamicCopy`) instead of the older rule lines.
- A label found online for a shop page that then scores joins `products` through `keepOnlineProduct` (shopOnlineProduct.server.ts) under a `label-web-` key from `onlineProductKey`, source `online_label` (unprotected, so a label photo or verified pack wins); it is skipped when the catalogue already holds that name, since a second same-named row with another score would unsettle name matching, and when the product names no brand.
