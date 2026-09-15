# Story page — an illustration for every section

## Goal

Each of the five sections on `/family` (Our Story) opens with a bespoke illustration that represents it, sitting between the heading and the text. The set shares one visual style so the page feels designed, not stock.

## Style

One consistent look across all five: soft flat illustration, Sláinte greens (deep green, light green, cream/white highlights), rounded shapes, minimal detail, dark-theme friendly. No text baked into the images except where a mockup needs a score number. Generated at wide aspect (~1200x630) and shown at a capped height, rounded corners, inside the section.

## The five illustrations

1. **The moment it clicked** — a protein-bar wrapper seen from the front, then turned around to reveal a long, dense ingredient list; the "turn it around" moment from the story.
2. **Why Ireland** — a soft green map of Ireland with supermarket-shelf/shopfront motifs, Irish-product feel.
3. **The Problem** — a phone mockup showing a bad product scoring low on the Sláinte Score (red/orange score ring, e.g. 23 Bad), representing apps that can't give a straight answer.
4. **Our Solution** — a phone mockup with a good score (green ring) and a scanning beam over a barcode, scanning covering many aisles.
5. **What we believe** — a simple flat illustration of five checkmarks / a checklist card in brand greens.

## Layout

- `StorySection` in `src/routes/family.tsx` gains an optional `image` prop; when present it renders directly under the heading (icon + title row), above the paragraphs.
- Images import from `src/assets/story/` (generated files), lazy-loaded, with alt text.
- On mobile they stack full-width; on desktop they sit full width of the text column at a max height so they don't dominate.

## Technical details

- Generate 5 images with the image tool into `src/assets/story/`.
- Edit only `src/routes/family.tsx` (add imports, `image` prop, render block).
- No text, scoring, or routing changes. Existing content untouched.
- Images contain no real brand marks (the bar is generic), so no IP issues.
