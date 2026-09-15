# Homepage corrections

Nine fixes across the homepage, navigation and page metadata. No sections are removed or shortened.

## 1. Cleaner page addresses

- "Our Story" moves from `/family` to `/story`; "Media" moves from `/together` to `/media`.
- Header, footer, in-page links and the sitemap all point at the new addresses.
- The old addresses stay alive as permanent redirects, so any link already shared still lands in the right place. `/about` (already a redirect) is repointed to `/story`.

## 2. One main heading

The page currently has two top-level headings. "Make better choices for your health." stays as the single main heading; the hidden "Sláinte: scan food and supplements" line becomes a second-level hidden heading so it still helps search engines without competing.

## 3. Logo and share image

- The logo file still carries the old "nura" name. It is re-registered under a Sláinte name and every reference updated (the old file is removed once nothing points at it).
- A permanent 1200x630 share image is created and added to the shared page metadata (`og:image` and `twitter:image`), pointing at a permanently hosted URL rather than a temporary preview address. This applies to every page, since they all use the same metadata helper.

## 4. Typos and headings

- "Everday" -> "Everyday".
- The stray lone period under "Product Alternatives." is removed.
- "With more coming soon!" -> "More categories coming soon."

## 5. Consistent alternative labels

In every comparison pair the higher-scoring product is labelled "Sláinte recommends this one" and the lower one "Lower scoring option." The third label, "Better of the two", is removed along with the score-threshold condition that produced it.

## 6. Mascot removed

The pointing-broccoli character is deleted, together with its component, its unused import in the score demo, and the block that rendered it under the AI section.

## 7. Description mentions Ireland

Homepage description becomes:

"Scan barcodes for free. Understand what's actually in the food, supplements and cosmetics you buy in Ireland. One simple 0-100 Sláinte Score."

## 8. Orphan recommendation card

The "Sláinte recommendation - 91/100" block in the AI section gets Flahavan's Organic Porridge Oats attached: pack photo, product name and score.

Important: the score shown will be the score the app actually produces for that product's barcode, not 91. The product is looked up and scored through Sláinte first, and whatever real number comes back is what appears on the card. If the product cannot be found with trustworthy data, I will report that instead of inventing a figure.

## Technical notes

- Routes: `src/routes/story.tsx` and `src/routes/media.tsx` hold the page content; `family.tsx` and `together.tsx` become `redirect({ to, replace: true })` stubs matching the existing `about.tsx` pattern; `pageHead` paths updated to the new URLs.
- `src/lib/seo.ts`: `pageHead` gains `og:image` / `twitter:image` built as `${SITE_ORIGIN}${asset.url}` from a new `src/assets/share-card.jpg.asset.json` so the URL is absolute and permanent.
- Logo: new `src/assets/slainte-apple.png.asset.json` via `lovable-assets`, `src/components/nura/logo.tsx` import updated, old pointer deleted with `lovable-assets delete`.
- `comparison.tsx`: drop `isRecommended`; label is `recommended ? "Sláinte recommends this one" : "Lower scoring option"`. `SectionHeading` copy `"."` removed.
- `categories.tsx`: title and typo fix.
- Delete `src/components/nura/mascot.tsx` and `src/assets/mascot-broccoli-down.png.asset.json`; remove imports/usages in `ai-section.tsx` and `score-demo.tsx`.
- Sitemap: add `/story` and `/media`.
