# Nura Coming Soon Landing Page

A premium, minimal one-page site for Nura, the food and supplement scanner. Green + off-white identity, large rounded type, generous whitespace, product as the hero. Waitlist emails saved in Lovable Cloud. No em dashes anywhere in the copy.

## Design system

- Palette: dark green `#164B36`, apple green `#79D32F`, soft green `#EEF8E8`, off-white `#FAFCF8` page background, charcoal `#172019` body text. No extra colours.
- Typography: Manrope (rounded, modern) loaded via a font link in the root route.
- Rounded cards, soft shadows, large short headlines, minimal nav.
- Uploaded apple + nura logo used directly for header, footer, final CTA mark, and favicon.

## Page sections (in order)

1. **Header**: apple logo + `nura`, "Coming soon", "Join the waitlist" button. Compact CTA on mobile.
2. **Hero**: small NURA label, "Know what's inside.", supporting copy, primary CTA, "Coming soon". Large phone mockup with a coded Nura score screen showing NURA SCORE, 92, EXCELLENT, Protein Bar, three highlights, and a "Why?" explanation.
3. **One scan. One score.**: three steps, Scan then Score then Understand.
4. **Nura Score demo**: large product card, 92 / 100 dominant, Protein/Sugar/Ingredients attributes, "Why?" line.
5. **Score scale**: 90 to 100 Excellent, 75 to 89 Good, 50 to 74 Okay, 0 to 49 Poor, in green tones only.
6. **Food and supplements**: two large cards with small example product chips.
7. **More than a score.**: score screen (86 GOOD) plus an AI conversation card ("Why isn't this higher?" and "What would you choose instead?" leading to a 91 / 100 recommendation). AI stays a supporting feature.
8. **Better choices, made simple.**: two comparison cards, 63 vs 91, "Nura recommends this one".
9. **A score you can trust.**: no paid scores, no sponsored rankings, clear methodology.
10. **Coming soon CTA**: soft green section, apple mark, "Know what's inside.", waitlist CTA.
11. **Footer**: logo, tagline, Privacy / Terms / Contact links, copyright 2026 Nura.

## Waitlist

Every CTA opens a simple modal: "Be first to know.", email field, "Join the waitlist", then "You're on the list." Emails are stored in Lovable Cloud (public insert-only waitlist table, duplicates handled gracefully, no public reads).

## Extra pages

Simple Privacy and Terms pages with placeholder copy, matching the site styling, linked from the footer. Contact links to a mailto address (placeholder you can change).

## Motion

Subtle only: apple fades in on load, score counts up from 0 when in view, cards slide in gently on scroll, soft hover and button transitions.

## Technical notes

- TanStack Start route at `/` replacing the placeholder index, plus `/privacy` and `/terms`.
- Reusable components: Header, Hero, PhoneMockup, ScoreCard, ScoreScale, CategoryCards, AiConversation, ComparisonCards, TrustSection, WaitlistDialog, Footer, all easy to swap for real app screenshots later.
- Enable Lovable Cloud; one migration creates `waitlist_signups` with grants and RLS allowing anonymous insert only.
- Waitlist submit goes through a server function with email validation.
- Unique SEO head metadata per route; logo uploaded as a CDN asset and set as favicon.
