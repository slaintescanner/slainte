# Why 0810020171792 came back empty — and the fix

## What that barcode is

It is the **Bondi Sands Thirsty Skin Hyaluronic Acid Serum, 30 ml** (an Australian skincare brand, US/Canada barcode range). I confirmed the product and its full ingredient list from public sources.

The scan did not fail because of a bug. Sláinte reads free public product databases (food, beauty, supplements) and **none of them hold this barcode** — the record simply does not exist. So the app had nothing to show.

I can find products like this by hand, which is what the plan below builds on.

## The fix, in two parts

### 1. Add the product so it scores right now

Add this serum to Sláinte's own product list with the details I verified:

- Name: Bondi Sands Thirsty Skin Hyaluronic Acid Serum
- Brand: Bondi Sands
- Type: cosmetic (scored on ingredients only, like the Dove wash)
- Full ingredient list as printed on the pack

Once added, scanning the barcode gives a proper Sláinte Score, the "What's inside" ingredient breakdown, risk dots, and the plain-language effect lines already built for cosmetics.

### 2. Make an unknown barcode useful instead of a dead end

Today an unfound barcode shows very little. Instead it will show:

- A clear line: we don't have this product yet.
- A **Take a photo of the ingredients** button. Sláinte reads the label, scores it, and shows the same breakdown.
- The result is kept to that person's own scan, not shared with everyone (as you chose).
- If they'd rather not photograph it, they can still enter the details by hand.

## Technical notes

- New verified-cosmetic entries live alongside the existing catalogue source used by `resolveProduct` in `src/services/products/sources/resolver.ts`, added as a fragment source so a public-database hit still wins when one exists later.
- The serum is classified as a cosmetic so `cosmeticIngredients.ts` / `cosmeticSummary.ts` handle scoring; no food nutrition panel is required or invented.
- The unknown-barcode state on `src/routes/product.$barcode.tsx` promotes the existing `LabelCapture` flow (`readLabelPhoto` / `saveLabelData`) with per-user persistence only.
- No scoring thresholds or methodology change.

## Out of scope

- Bulk-importing a commercial barcode directory.
- Sharing user-photographed products across accounts.
