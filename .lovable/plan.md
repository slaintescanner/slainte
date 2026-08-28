# Plan: Revert typography to the original (pre-enlargement) scale

## Goal

Undo the earlier "make fonts 2x bigger" change. All text across the site returns to its original, smaller size. No layout structure, content, or functionality changes — only font-size classes (and the spacing/padding that was enlarged alongside them) shrink back to their pre-enlargement values.

## Why this approach

The enlargement was applied across many components in several commits, with no single clean revert. The reliable path is to restore the documented original sizes per file. I have the exact pre-enlargement values from git for every affected file (hero, steps, score-demo, score-scale, section, ai-section, categories, comparison, trust, phone-mockup, header, waitlist-dialog). For files whose structure changed after enlargement (footer nav grid, final-cta auth CTA, header account dropdown, page-shell, legal pages, scan/product/dashboard), I keep the current structure and map the sizes to the same original scale.

## Target typographic scale (original)

```text
eyebrow / micro labels   text-xs        (sm:text-sm)
body copy                text-sm/base   (sm:text-lg)
card titles (h3)         text-xl        (sm:text-2xl)
section heading (h2)     text-4xl       (sm:text-5xl)
hero / page h1           text-[3.25rem] (sm:text-7xl)  (hero)
page hero h1 (content)   text-4xl       (sm:text-5xl)
big score numbers        text-6xl / text-8xl
footer links            text-sm
buttons                 h-14, text-base
section padding         py-20 (sm:py-28)
```

## Files and changes

### Shared components (cascades to all content pages)
- `src/components/nura/section.tsx`
  - Section: `py-24 sm:py-32` → `py-20 sm:py-28`
  - SectionHeading eyebrow `text-base sm:text-lg` → `text-xs`, tracking 0.3em → 0.2em; h2 `text-5xl sm:text-7xl` → `text-4xl sm:text-5xl`; copy `text-2xl sm:text-3xl` → `text-base sm:text-lg`; restore `align` prop and `max-w-2xl`.
- `src/components/nura/page-shell.tsx` — reduce every enlarged size to the target scale:
  - PageHero h1 `text-5xl sm:text-7xl` → `text-4xl sm:text-5xl`; lead `text-3xl sm:text-4xl` → `text-lg sm:text-xl`; intro `text-2xl sm:text-3xl` → `text-base sm:text-lg`.
  - Block h2 `text-4xl sm:text-6xl` → `text-3xl sm:text-4xl`; body `text-2xl sm:text-3xl` → `text-base sm:text-lg`.
  - Points li `text-xl sm:text-2xl` → `text-sm sm:text-base`.
  - CardGrid label `text-base sm:text-lg` → `text-xs`; title `text-3xl sm:text-4xl` → `text-xl sm:text-2xl`; body `text-xl sm:text-2xl` → `text-sm sm:text-base`.
  - RelatedLinks h2 `text-4xl sm:text-6xl` → `text-3xl sm:text-4xl`; link pills `text-xl sm:text-2xl` → `text-sm sm:text-base`.
  - Sources h2 `text-3xl sm:text-4xl` → keep; list `text-xl sm:text-2xl` → `text-sm sm:text-base`.
  - PageCta h2 `text-5xl sm:text-7xl` → `text-4xl sm:text-5xl`; copy `text-2xl sm:text-3xl` → `text-base sm:text-lg`; button `h-16 px-12 text-2xl sm:h-20 sm:text-3xl` → `h-14 px-9 text-base sm:h-14`; back link `text-xl sm:text-2xl` → `text-sm`.
  - Disclaimer `text-xl sm:text-2xl` → `text-sm sm:text-base`.
  - Breadcrumbs `text-base sm:text-lg` → `text-xs sm:text-sm`.

### Landing components (exact original values from git)
- `hero.tsx` — eyebrow `text-xs` tracking 0.32em; h1 `text-[3.25rem] sm:text-7xl`; copy `text-lg`; button `h-14 px-8 text-base`; "Coming soon" `text-sm`; restore centered flex layout and PhoneMockup `max-w-[380px]`.
- `steps.tsx` — number `text-sm` tracking 0.2em; h3 `text-2xl`; copy `text-sm`; card `rounded-3xl p-7`; grid `mt-14 gap-4`.
- `score-demo.tsx` — container `max-w-3xl p-8 sm:p-12`; h2 `text-3xl sm:text-4xl`; label `text-xs`; score `text-8xl`; /100 `text-2xl`; item dt `text-xs`, dd `text-xl`; Why label `text-xs`, text `text-base`.
- `score-scale.tsx` — container `mt-12 max-w-3xl space-y-3`; card `rounded-3xl p-5 sm:p-6`; range `text-sm`; label `text-2xl`; bar `h-2.5`.
- `ai-section.tsx` — phone `max-w-[290px]`; bubbles `text-sm sm:text-base`; recommendation card: score `text-4xl`, label `text-sm`, restore horizontal layout.
- `categories.tsx` — card `p-8 sm:p-10`; title `text-xs`; copy `text-lg`; pills `px-4 py-2 text-sm`.
- `comparison.tsx` — card `rounded-[2rem] p-8`; name `text-sm`; score `text-6xl`; verdict `text-sm`; pill `px-4 py-2.5 text-sm`, mark `h-5`.
- `trust.tsx` — card `rounded-3xl p-7`; bar `h-2 w-8`; h3 `text-xl`; copy `text-sm`.
- `final-cta.tsx` — keep auth CTA; mark `h-20 w-20`; h2 `text-4xl sm:text-6xl`; copy `text-lg`; button `h-14 px-9 text-base`.
- `footer.tsx` — keep nav grid; logo `markClassName h-8 w-8 wordClassName text-xl sm:text-2xl`; tagline `text-sm`; column heading `text-xs sm:text-sm`; links `text-sm`; legal nav `text-sm`; copyright `text-xs`.
- `header.tsx` — keep account dropdown; logo `h-8 w-8 text-xl sm:text-2xl`; nav/account links `text-sm`; buttons `h-10 px-4 text-sm` / `size="sm"`.
- `phone-mockup.tsx` — ScoreBadge `px-3 py-1 text-[11px]`; header `text-[10px]`; score `text-6xl`; product `text-sm`; highlights `px-3 py-2.5 text-sm` dot `h-1.5`; Why `text-[10px]`/`text-xs`; PhoneMockup `max-w-[320px]`.
- `waitlist-dialog.tsx` — container `p-8 sm:max-w-md`; mark `h-12 w-14`; title `text-3xl`; body `text-sm`; input `h-12 text-base`; button `h-12 text-base`.

### Legal routes
- `privacy.tsx`, `terms.tsx`, `cookies.tsx` — h1 `text-6xl sm:text-7xl` → `text-3xl sm:text-4xl`; body `text-xl sm:text-2xl` → `text-sm sm:text-base`; h2 `text-3xl sm:text-4xl` → `text-base sm:text-lg`; back link `text-xl` → `text-sm`.

### App routes (built at enlarged scale; reduce to match)
- `scan.tsx` — SignInGate logo `h-14 text-4xl` → `h-10 text-2xl`; h1 `text-4xl sm:text-6xl` → `text-2xl sm:text-3xl`; copy `text-xl sm:text-2xl` → `text-base sm:text-lg`; buttons to `h-12 text-base`.
- `product.$barcode.tsx` — h1 `text-4xl sm:text-6xl` → `text-2xl sm:text-3xl`; section h2 `text-3xl sm:text-4xl` → `text-xl sm:text-2xl`; nutrition values `text-3xl` → `text-xl`; body `text-xl` → `text-base`; back link `text-lg` → `text-sm`.
- `_authenticated/dashboard.tsx`, `_authenticated/history.tsx` — headings and scan list text reduced one step to match (h1 `text-3xl sm:text-4xl` → `text-xl sm:text-2xl`; body `text-xl sm:text-2xl` → `text-sm sm:text-base`).

## What is NOT changing
- No content, copy, links, or component structure removed.
- The footer nav grid, auth CTAs, account dropdown, and scanner UI stay.
- Colors, spacing rhythm, and layout composition stay; only the enlarged font-size and oversized padding classes shrink back.

## Verification
- Run the build (no type changes, so it should stay green).
- Playwright screenshot of the home page and one content page at desktop and mobile to confirm text is visibly smaller and nothing overflows or breaks layout.
