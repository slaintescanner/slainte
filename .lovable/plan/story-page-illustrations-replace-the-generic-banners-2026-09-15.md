# Story page illustrations: replace the generic banners

The five wide illustration banners look like stock blog headers. Replace them with the same floating phone treatment used on the homepage, plus one floating shape of Ireland.

## What changes

**The moment it clicked** — a floating phone showing a real product with its long ingredient list on screen (real packshot, real ingredients), tilted and shadowed like the homepage phone. No banner image.

**Why Ireland** — just the shape of Ireland, floating: a green silhouette on the page background, no card, no border, no scenery around it.

**The Problem** — a floating phone showing a genuinely bad-scoring product: real packshot, real score, red band.

**Our Solution** — a floating phone showing the same screen the app really produces for a good product: real packshot, real score, green band.

**What we believe** — no illustration. It is a list of beliefs; a picture adds nothing.

Products used will be different from the ones already on the homepage (no Tayto, Keogh's, M&M's, Keelings, Kinetica, Dove), and every score shown is one the app actually produces for that barcode — I will scan each product before the copy is written, and if a score does not come out the way the section needs, I pick a different real product rather than change the number.

The five generated banner images are deleted.

## Technical details

- Reuse `PhoneMockup` from `src/components/nura/phone-mockup.tsx` for the frame and the existing float/tilt classes from `hero-phone-demo.tsx`, so the Story phones match the homepage exactly.
- New `StoryPhone` helper inside `src/routes/family.tsx`: packshot from the existing `src/assets/*.asset.json` pointers, product name, score, band colour token (`risk-free`/`risk-low`/`risk-moderate`/`risk-high`), and a short screen body (ingredient list or score reasons).
- `StorySection` gains a `visual?: React.ReactNode` prop replacing the current `image` prop; the `<img>` banner block is removed.
- Ireland: inline SVG path of the island filled with the accent token, sized ~13rem, with the float animation. No raster asset.
- Scores verified by resolving each barcode through the existing lookup in the running app; nothing is hand-written.
- Delete `src/assets/story/*.jpg` and their imports.
