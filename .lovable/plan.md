# Change favicon to the Nura apple mark

## Goal
Replace the current favicon so it matches the apple mark from the uploaded Nura logo exactly, instead of the current version which has a dark-green highlight on a black background.

## Current state (verified)
- `public/favicon.png` exists (64x64) and `src/routes/__root.tsx` line 97 already references `{ rel: "icon", href: "/favicon.png", type: "image/png" }`.
- The uploaded source logo is `/mnt/user-uploads/ChatGPT_Image_Aug_12_2026_at_02_58_08_PM.png` (1254x1254), white background, apple mark with a WHITE highlight in the upper portion, "nura" wordmark + tagline below.
- Current favicon differs from the logo: highlight is dark green (logo is white), background is black (logo is white).

## Plan
1. Crop the apple mark (upper portion of the logo, excluding the "nura" wordmark and tagline) from the uploaded source PNG.
2. Downscale and pad to a square 64x64 favicon with ImageMagick: `magick <crop> -resize 64x64 -background none -gravity center -extent 64x64 public/favicon.png`. Use a transparent background so the apple sits cleanly in browser tabs on both light and dark chrome.
3. No code change needed - `__root.tsx` already points at `/favicon.png`. Verify the favicon renders the white-highlight apple on a transparent background.
