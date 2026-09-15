# Delete the About page, rename "Story" to "Our Story"

## What changes

1. **Remove the About page.** Delete `src/routes/about.tsx` and every link to it:
   - Footer: remove the "About" link; rename the "Family" link to "Our Story".
   - Header: rename the "Story" link to "Our Story" (still goes to /family).
   - `methodology.tsx` and `contact.tsx`: remove the "About Sláinte" entry from their related-links blocks.
   - Sitemap: remove `/about`.
2. **Keep the old /about URL working.** Since the site is published, replace the route with a permanent redirect to `/family` so any existing shared links don't 404.

## Technical details

- Replace `src/routes/about.tsx` with a route whose `beforeLoad` calls `redirect({ to: "/family", replace: true })` — no page content.
- No other pages, metadata, or content change. `/family` already titles itself "Our Story — why Sláinte exists".
