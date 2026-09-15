# Fix the two scanner screens in the How to use steps

Match the real app: step 1 is the camera still starting (empty dark frame), step 2 is the camera actually looking at a product.

## Step 01 — Open the scanner
- Frame is empty and dark, no barcode, no scan line.
- Caption underneath: "Starting the camera".

## Step 02 — Point at the barcode
- Inside the frame, show the real photo you supplied: the olive oil bottle as seen through the scanner.
- Keep the green scan line across the middle of the photo.
- Caption underneath: "Position the barcode inside the frame".

## Technical details
- `src/components/nura/step-wizard.tsx`: split `CameraScreen` into two states via a prop — `empty` (dark inner frame, no scan line, no barcode) and `live` (photo fill + scan line). Remove the drawn `Ean13` barcode from step 1; keep the `Ean13` helper only if still used elsewhere, otherwise delete it.
- Crop the framed camera region out of the uploaded screenshot `user-uploads://IMG_2230-2.jpeg` (the olive oil view inside the rounded frame, excluding the app chrome), then register it with `lovable-assets create` as `src/assets/scanner-olive-oil.jpg.asset.json` and import the pointer for step 2's frame fill (`object-cover`).
- No copy or layout changes elsewhere; step 3 and step 4 screens untouched.
