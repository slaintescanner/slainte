# Swap the footer landscape image

The user uploaded a new misty-hills landscape and wants it as the footer art.

## Changes

1. Upload the uploaded image (`user-uploads://footer.jpg`) as a CDN asset via `lovable-assets create`, writing the pointer to `src/assets/footer.jpg.asset.json`.
2. In `src/components/nura/footer.tsx:3`, swap the import from `footer-landscape.png.asset.json` to the new `footer.jpg.asset.json` (rename the import identifier accordingly). No layout changes — the footer structure, sizing, and content stay identical.
3. Optionally delete the old `footer-landscape.png` asset if nothing else references it (check with rg first; leave it in place if referenced elsewhere).

## Verify

- Typecheck/build green.
- Preview the homepage footer on desktop and mobile to confirm the new art renders full-bleed along the bottom.
