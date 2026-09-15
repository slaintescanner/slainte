# How to use — one unified hero

Merge the page hero and the "Sign up for free" block into a single, stronger section above the step wizard. The wizard itself is untouched.

## What changes

Today the top of the page is three stacked blocks that repeat each other: the hero ("How to use Sláinte" / "No chemistry degree required." / intro), then "It takes four seconds" / "Sign up for free." / the premium line, then the wizard. The first two become one hero:

- Eyebrow: "It takes four seconds" (small uppercase badge).
- H1: "How to use Sláinte".
- Tagline: "No chemistry degree required."
- Intro sentence (unchanged wording): "Point your camera at a barcode and you get a 0–100 score, a clear breakdown of what's inside, and a better option when one exists."
- A real CTA button "Sign up for free" linking to /auth — currently the sign-up line is plain text with no action.
- The premium line ("You can also join premium to unlock deeper insights, AI powered shopping assitance, offline scanning and more...") becomes small supporting text under the button.

## Look

- One generous cream hero panel (rounded, matching the page's card style) containing all of the above, so it reads as a single unit rather than stacked text blocks.
- The four score-band colours (green / light green / orange / red) appear once as a small decorative dot row inside the hero, echoing the score scale — subtle, not a second feature card.
- Existing fade-in reveal animation kept; no new motion beyond that.
- Typography and colours stay on the existing Sláinte tokens (deep green text, cream/card surfaces). No new fonts.

## Technical details

- Edit `src/routes/how-to-use.tsx` only: replace the current `PageHero` + first `Section` pair with a single custom hero block local to that route (PageHero stays unchanged for every other page).
- The `StepWizard` render below moves unchanged into the new layout; its code is not touched.
- Keep the route's `head()` metadata exactly as is.
- Responsive: single column, centred on mobile; slightly wider text column on desktop.
