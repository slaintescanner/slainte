# Fill the Product A / Product B comparison slots (Tayto + Keogh's)

## Goal
Replace the placeholder "Product A" / "Product B" cards in the homepage comparison section with the two real scanned products, in the order the user specified, using their actual scores and product imagery.

## Current state (confirmed)
- `src/components/nura/comparison.tsx` renders two cards from a local `products` array: "Product A" (63, "Okay") and "Product B" (91, "Excellent"). No images are rendered.
- `src/assets/tayto-cheese-onion.webp.asset.json` already exists — clean square Tayto Cheese & Onion image on the CDN.
- Keogh's Crinkle Cut Spicy Sweet Chilli has no clean image yet; the source screenshot `IMG_2186.jpeg` is available under user uploads. Earlier coordinate crops failed, so the image needs an edit-based isolation.
- The user's real results: Tayto Cheese & Onion = 21/100 (Bad), Keogh's Crinkle Cut Spicy Sweet Chilli = 49/100 (Poor, the better/recommended one).

## Changes

1. **Create the Keogh's image asset**
   - Isolate the Keogh's bag from `IMG_2186.jpeg` using image editing (clean background, product only).
   - Upload via `lovable-assets` as `src/assets/keoghs-chilli.webp.asset.json`.

2. **Update the comparison cards** (`src/components/nura/comparison.tsx`)
   - Product data becomes, in order:
     - Tayto Cheese & Onion — score 21, verdict "Bad", not recommended
     - Keogh's Crinkle Cut Spicy Sweet Chilli — score 49, verdict "Poor", recommended
   - Add a product image tile at the top of each card, matching the homepage phone-demo style: rounded square, `object-contain` with light padding so neither bag is cropped or zoomed.
   - Band verdict colour matches the score band colours already used on the product page (red for Bad, orange for Poor).
   - Keep the existing card layout, "Sláinte recommends this one" / "Lower scoring option" labels, and section copy otherwise unchanged.

## Verification
- Typecheck and build pass.
- Playwright screenshot of the homepage comparison section on desktop and mobile widths to confirm both images render cleanly in their tiles and the order is Tayto first.
