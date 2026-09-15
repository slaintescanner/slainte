# Finish the marketing page — remaining work

## What's already done

The homepage itself is complete: hero, "one scan, one score" steps, food phone demo (Kinetica / Mars Protein), cosmetics phone demo (Dove), categories, the Tayto demo section, the M&M's vs Keelings comparison, "Scan here" CTA, and the footer image.

## What's left

### 1. Four header-linked pages are empty shells

The header links **How to use**, **Story**, **Sovereignty**, **Media** — every one opens a page that says only "Coming soon." Each needs real content:

- **How to use** (`/how-to-use`) — short step-by-step: open the scanner, point at a barcode, read the score, check "What's inside", see a better option. Written for a first-time visitor.
- **Story** (`/family`) — why Sláinte exists: Irish-made, frustration with labels nobody can read, "you deserve to know what's in the stuff you use."
- **Sovereignty** (`/sovereignty`) — independence page: no brand money, no paid scores, how scoring decisions are made and published (links to `/methodology`).
- **Media** (`/together`) — press/brand assets: logo, short company description, contact email.

All copy drafted by me in the existing voice; you review before it ships. Nothing on these pages will invent facts (no fake press logos, no fake founder names — I'll ask you for the contact email and any real names first).

### 2. Homepage search/social metadata is stale

The browser tab and share preview still read "Scan food and supplements. Get a simple 0 to 100 Sláinte Score…" — the old tagline. Update to match the current page copy ("Scan barcodes for free. Understand what's actually in the products you consume.") and refresh the four new pages' metadata at the same time.

### 3. Footer links

The footer only links to Privacy / Terms / Cookies. Add the four new pages (How to use, Story, Sovereignty, Media) so visitors can actually reach them.

## Out of scope

No changes to the scanner, scoring, product pages, or any homepage section layout. No new imagery unless a page genuinely needs it.

## Technical details

- Edit: `src/routes/how-to-use.tsx`, `family.tsx`, `sovereignty.tsx`, `together.tsx` (replace "Coming soon" bodies with real sections using the existing `PageShell`/`PageHero`)
- Edit: `src/routes/index.tsx` head metadata; `src/components/nura/footer.tsx` links
- No database, no scoring changes
