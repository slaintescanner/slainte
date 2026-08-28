# Plan: Wire the Nura footer illustration into the footer

## What arrived
`Footer_image.png`, 1920x640 px. The top ~60 percent is near-white (`rgb(254,254,254)`); the bottom ~40 percent is a layered mint and green hill landscape with small trees on the left and the smiling green Nura apple mascot with outstretched arms on the right.

Because the image already carries its own white upper region, it works exactly like the Yuka footer: one full-bleed background image with the link content sitting over the white part, rather than a separate banner strip below the content.

## Change

Replace the placeholder gradient strip currently in `src/components/nura/footer.tsx` with the real illustration, used as a single full-bleed background behind the whole footer.

- Externalize the upload to a CDN asset pointer:
  `lovable-assets create --file /mnt/user-uploads/Footer_image.png --filename footer-landscape.png > src/assets/footer-landscape.png.asset.json`
- Import the pointer and set the image as a full-width background on the `<footer>`, anchored bottom-center, sized to cover the width so the hills always sit flush with the bottom edge and the mascot stays on the right.
- Remove the `FooterBanner` placeholder component and the separate `h-40 sm:h-52 md:h-64` strip div.
- Keep the existing two-row content structure: logo plus tagline on the left, Product and Company columns plus the legal row on the right.
- Add bottom padding to the footer so the content row clears the hills and nothing overlaps the mascot: content sits in the white upper band, with roughly the lower 40 percent of the footer left as clear illustration.
- Set the footer background colour to the image's off-white so the seam is invisible on very wide viewports, and keep `overflow-hidden`.

## Responsive behaviour
- Desktop: content row across the top, illustration filling the lower band edge to edge.
- Tablet and mobile: content stacks and centres; the illustration keeps its bottom anchor. Because the mascot lives on the right edge, the background is positioned so it stays visible rather than cropping out, with a reduced footer height on small screens.
- The image is decorative, so it is applied as a CSS background with no alt text needed, or as an `<img>` marked `aria-hidden`.

## Files changed
- `src/components/nura/footer.tsx` - swap placeholder for the real illustration, adjust padding and heights.
- New `src/assets/footer-landscape.png.asset.json` - CDN pointer for the upload.

## Verification
- Confirm the build is clean.
- Screenshot the footer at desktop and mobile widths to check the hills sit flush to the bottom, the mascot is fully visible, no text overlaps the illustration, and there is no horizontal overflow.

## Out of scope
No copy changes, no link changes, no em dashes.
