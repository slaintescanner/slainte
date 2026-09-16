# Add Sibly, Whole Supp and Soul Food Oats products

Three small Irish brands, added to the product catalogue so they can be scanned and scored like anything else. Only real, published data — nothing invented.

## Brands in scope

- **The Sibly Food Co.** (thesibly.ie) — energy balls, flapjacks, macaroons, date bites. One item is already in the catalogue (Classic Nut Butter Energy Balls) but has no score yet.
- **Whole Supp** (wholesupp.com) — Superfood Meal Shake, flavours Vanilla, Chocolate, Caramel Sea Salt, Strawberry. At least one confirmed barcode (Vanilla, 5070000339023).
- **Soul Food Oats** (soulfooddublin.ie) — overnight oats, e.g. Biscuit Baby, Hazelnut Chocolate.

## Rules agreed

1. **Only items with a confirmed real barcode get added**, so every one works in the scanner. No made-up barcodes.
2. **Per-100g values only.** Where a brand publishes per-pot or per-ball figures, they are converted only when the exact pack weight is also published. If the weight isn't stated, the item is left out rather than guessed.
3. Ingredients and allergens are copied from the brand's own published listing, unchanged.
4. Scores are produced by the existing Sláinte scorer from those stored values — never typed in by hand.

## Steps

1. **Collect** each brand's product pages plus their entries in the open food databases, and pull: name, flavour, barcode, pack/serving weight, ingredients, allergens and nutrition table.
2. **Verify barcodes** by looking each candidate up through the app's own lookup path. Confirmed barcode + per-100g nutrition + ingredients = eligible.
3. **Add eligible products** to the catalogue with brand, name, image where published, ingredients and per-100g nutrition, marked as verified brand data.
4. **Score them** with the existing scorer and store the score plus its breakdown, so product pages, the one-liner and the ingredient dots all work.
5. **Backfill the existing Sibly row** with real ingredients and nutrition so it stops showing as unscored.
6. **Test scan each one** end to end and add them to the scan history so they can be checked in the app.
7. **Report back** the exact list added, and separately the items that had to be skipped and why (usually no published barcode or no pack weight), so barcodes can be photographed later.

## Technical notes

- Rows go into `products` (barcode, name, brand, image_url, ingredients_text, nutriments, additives, score, score_breakdown, source), inserted on the barcode key so nothing existing is duplicated.
- Scoring reuses `src/services/score` — no new scoring logic, no thresholds changed.
- No schema change and no frontend change; these are catalogue rows plus verification.
- Expected outcome is a small number of products per brand (likely 1-4 each), not a bulk load. Coverage is limited by what these brands actually publish.
