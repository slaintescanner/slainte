&nbsp;

&nbsp;

# WverythinFinish the marketing page — remaining work

## What's already done

The homepage itself is complete: hero, "one scan, one score" steps, food phone demo (Kinetica / Mars Protein), cosmetics phone demo (Dove), categories, the Tayto demo section, the M&M's vs Keelings comparison, "Scan here" CTA, and the footer image.

## What's left

### 1. Four header-linked pages are empty shells

The header links **How to use**, **Story**, **Sovereignty**, **Media** — every one opens a page that says only "Coming soon." Each needs real content:

- **How to use** (`/how-to-use`) — short step-by-step: open the scanner, point at a barcode, read the score, check "What's inside", see a better option. Written for a first-time visitor. Should also cta to a premium features section ( use the Yuka application page for example)
- **Story** (`/family`) — why Sláinte exists: Irish-made, frustration with labels nobody can read, "you deserve to know what's in the stuff you use." Change this to Our Story, add some info in about my name is Dylan, 30 from Ireland. I've always been into fitness and after turning 30 and seeing family members health detuiorate I wanted to make sure I had the best chance possible as I matured. Make this cause and sound like me. Play on emotion, moonshots and Goldilocks. Use the structure of the page from Yuka, not a generic landing page. It's like a notion or menu style.
- **Sovereignty** (`/sovereignty`) — independence page: no brand money, no paid scores, how scoring decisions are made and published (links to `/methodology`).
- **Media** (`/together`) — blog index: latest posts on ingredients, decoding labels, Irish products, and what's coming next. First posts drafted by me; you review before they ship.

All copy drafted by me in the existing voice; you review before it ships. Nothing on these pages will invent facts (no fake press logos, no fake founder names — I'll ask you for the contact email and any real names first).

### 2. Homepage search/social metadata is stale

The browser tab and share preview still read "Scan food and supplements. Get a simple 0 to 100 Sláinte Score…" — the old tagline. Update to match the current page copy ("Scan barcodes for free. Understand what's actually in the products you consume.") and refresh the four new pages' metadata at the same time. 

&nbsp;

Everything needs to be SEO heavy, think of Yuka structure for anything when building page layers. Don't just use text, use graphs, buttons, different matching fonts, illustrations of our characters. And shapes layered in to name each section on each page flow well.

## Out of scope

No changes to the scanner, scoring, product pages, or any homepage section layout. No new imagery unless a page genuinely needs it.

## Technical details

- Edit: `src/routes/how-to-use.tsx`, `family.tsx`, `sovereignty.tsx`, `together.tsx` (replace "Coming soon" bodies with real sections using the existing `PageShell`/`PageHero`)
- Edit: `src/routes/index.tsx` head metadata
- No database, no scoring changes