# What has to be done — remaining work

## A. Homepage corrections (approved earlier, never implemented)

1. **Route renames** — `/family` → `/story`, `/together` → `/media`.
  - New route files hold the page content; `family.tsx` and `together.tsx` become redirect stubs (same pattern as `about.tsx` → now redirects to `/story`).
  - Header, footer, and all in-page links updated to the new paths; sitemap adds `/story` and `/media`, drops `/family` and `/together`.
2. **Single H1 on the homepage** — keep "Make better choices for your health." as the only H1; the visually-hidden "Sláinte: scan food and supplements" becomes an H2.
3. **Logo asset rename** — `nura-apple.png` → `slainte-apple.png` (registered fresh, all references updated, old asset deleted).
4. **Share image (og:image)** — add a permanently hosted share card from project assets so link previews don't depend on the platform auto-screenshot; wire it into `pageHead`.
5. **Typos / copy** — "Everday" → "Everyday"; remove the stray lone period after "Product Alternatives."; "With more coming soon!" → "More categories coming soon."
6. **Comparison labels** — higher-scoring item always "Sláinte recommends this one", lower always "Lower scoring option"; remove "Better of the two".
7. **Mascot cleanup** — delete `mascot-broccoli-down.png` and the mascot usages (including the "Better picks below" bubble in the AI section).
8. **Meta description** — add Ireland: "Scan barcodes for free. Understand what's actually in the food, supplements and cosmetics you buy in Ireland. One simple 0–100 Sláinte Score."
9. **Orphan card** — attach Flahavan's Organic Porridge Oats to the "Sláinte recommendation" card. The score shown must be the app's real output: scan/verify it through the app first, never reuse the displayed 91.

## B. Leftover cleanups

10. Remove the now-unused `Scale` import in `src/routes/sovereignty.tsx`.
11. Confirm a clean build (last turn ended before verification).

## C. Waiting on your decision (not planned yet)

- Cosmetics with no ingredient list — score honestly as unrated, or block?
- Junk/placeholder product names from lookups — clean up how?
- Sugary-drink caps — make full-sugar fizzy drinks score harsher?
- The carousel "Offline Scanning" apple is still red (not logo green) — recolour too?

The scanner currently doesn't work or takes way to long to look up stuff, we need a plan to get a larger database.

## Verification

- Build clean; Playwright check of the homepage and the renamed `/story` and `/media` routes (including old links redirecting).