# Plan: Yuka-style footer with banner image

## Goal
Restructure the Nura footer to match the Yuka footer: a wide, short footer with compact link columns across the top and a full-width illustration banner running along the bottom. Replace the current centered column layout.

## Reference
Yuka footer (user screenshot, 1920x434 px): top row holds the logo plus 3 columns of links and a legal/language cluster; bottom is a full-width landscape illustration spanning the entire width. Wide and short overall.

## Layout (two rows)

Row 1 - content (compact, generous side padding):
- Left: Nura apple mark + wordmark, with the "Know what's inside." tagline beneath.
- Right: two link columns (Product, Company) as already trimmed, plus a legal row (Privacy, Terms, Cookies) and a small "(c) 2026 Nura" line.
- Aligned in a horizontal flex row on desktop, stacked on mobile.
- Keeps all existing internal links; no new routes.

Row 2 - banner image:
- Full-bleed (edge to edge, breaking out of the page max-width) image strip.
- Short height, object-cover, matching the Yuka bottom-strip proportion.
- The image the user is attaching drives this; once received it is externalized to a Lovable Asset and referenced by its CDN URL.

## Sizing target
- Overall footer wide and short, echoing Yuka's 4.4:1 footprint rather than the current tall centered stack.
- Banner strip roughly half the footer height, full width.
- Content row kept tight so the banner reads as the dominant element.

## Image handling
- Once the user attaches the wide footer image, externalize it with `lovable-assets create` from `/mnt/user-uploads/<file>` into `src/assets/footer-banner.<ext>.asset.json`.
- Reference `footerAsset.url` in the banner `<img>`.
- If the attached image is not wide enough for a full-bleed strip, use `object-cover` with a fixed short height so it crops cleanly without distortion.

## Styling rules
- Use semantic design tokens only (no hardcoded colors). Green accents via `--accent-foreground` / `--primary`; background via `--background`.
- Keep Manrope typography and the existing compact scale (recently reverted to 1x).
- No em dashes in any copy.

## Files changed
- `src/components/nura/footer.tsx` - rewrite to the two-row layout.
- New `src/assets/footer-banner.<ext>.asset.json` - created from the attached image.

## Out of scope
- No new routes, no footer link additions, no app store buttons (Nura is a web app).
- No changes to other pages or the header.
