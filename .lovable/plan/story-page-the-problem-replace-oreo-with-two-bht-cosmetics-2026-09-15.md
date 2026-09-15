# Story page: "The Problem" — replace Oreo with two BHT cosmetics

The Problem section on `/family` currently shows one Oreo score phone. Replace it with two major-brand cosmetics that genuinely contain BHT, each showing the Sláinte score and our ingredient breakdown.

## Verified products (real scans, nothing invented)

Both scored through the app's own `calculateCosmeticScore` pipeline:

**Clean & Clear Blackhead Clearing Daily Scrub** — barcode 3574660149807
- Score 49/100, band Poor, confidence Moderate
- Breakdown rows for the phone:
  - BHT — Synthetic antioxidant, high risk (red)
  - Parfum — Fragrance, moderate (orange)
  - Disodium EDTA — Stabiliser, low (light green)
  - Glycerin — Texture adjustment, no flag (green)
- Packshot: Open Beauty Facts `front_fr` image

**L'Oréal Paris Elvive Extraordinary Oil** — barcode 3600522263685
- Score 49/100, band Poor, confidence Low
- Breakdown rows for the phone:
  - BHT — Synthetic antioxidant, high risk (red)
  - Parfum — Fragrance, moderate (orange)
  - Cyclopentasiloxane — Smoothing agent, low (light green)
  - Tocopherol — Vitamin E, no flag (green)
- Packshot: Open Beauty Facts `front_en` image

Note: the user asked for Simple, but no Simple product in the open database lists BHT, so these two verified major-brand BHT cosmetics are used instead. Dove is excluded (already on the homepage).

## Changes

1. **Assets** — download the two packshots from Open Beauty Facts and save them as project assets in `src/assets/` (same `*.jpg.asset.json` pattern as the existing story products).

2. **`src/components/nura/story-phone.tsx`** — add a `StoryCosmeticPhone` (or extend `StoryScorePhone` with an optional ingredient-rows block): packshot, product name, brand, score circle with band colour, then 3–4 ingredient breakdown rows with the same coloured risk dots used elsewhere. Same floating-phone frame as the existing story phones, no float animation (that was removed earlier).

3. **`src/routes/family.tsx`** — in the `goldilocks` ("The Problem") section, replace the single Oreo `StoryScorePhone` visual with a grid of the two cosmetic phones: side by side on `sm+`, stacked on mobile. Remove the now-unused `oreoImage` import (the `oreo-original.jpg.asset.json` file itself stays — it may be referenced elsewhere).

4. **Copy unchanged** — the section text ("two traps", "okay in moderation", cosmetic context line) stays as approved; the two phones now visually match the cosmetic line in that text.

5. **Verify** — build clean; Playwright screenshot of the section confirms both phones render with correct scores (49, Poor, red band) and risk-dot colours.
