# Step wizard — real barcode inside the step-1 scanner

Put a genuine, scannable barcode inside the scan frame on the first step's phone screen (the "Open the scanner" step on How to use), instead of the empty frame with just a scan line.

## What changes

- Step 1's camera screen shows a real EAN-13 barcode in the middle of the scan frame, with the green scan line running across it — like the user is pointing at an actual pack.
- The barcode is a real, valid one: Flahavan's Irish Multi-Seed Porridge Oats (5099801006316), the same product used on step 3's score screen, so the little demo story stays consistent.
- The digits are printed under the bars, like a real pack.

## How it's built

- A tiny EAN-13 renderer in `src/components/nura/step-wizard.tsx`: encodes the 13 digits to the official bar pattern and draws it as crisp SVG — a genuinely scannable barcode, not a stock photo or AI image.
- Replaces the decorative bar-strip currently used; step 2 ("Point at the barcode") uses the same real barcode so both scanner screens match.

## Technical details

- New `Ean13({ code }: { code: string })` component in step-wizard.tsx (standard EAN-13 L/G/R encoding tables, guard bars, quiet zones, digits under the bars). No new packages.
- CameraScreen shows `<Ean13 code="5099801006316" />` on a white card inside the frame on both steps 1 and 2.
- No copy, colour, or layout changes elsewhere.
