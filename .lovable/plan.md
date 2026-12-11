# Additive checker landing page: hero and footer link

## What you'll get
- A new page at /additive-checker with its own page title and sharing preview.
- An "Additive checker" link in the footer, under a new Scanners column.
- A hero section built from your Tayto mockup:
  - Headline "An additive checker that shows what's worth a second look", with "additive checker" on the pale green highlight.
  - A short paragraph, a dark green "Check additives" button that opens the scanner, and a "Built for Irish & EU products" note.
  - The Tayto scanning phone on the right, with the floating "Additives 6" sheet.
- Checked on desktop and phone.

## Next
Further sections get added one at a time as you attach each image.

## Technical details
- New route src/routes/additive-checker.tsx with head() meta (title, description, og tags), reusing Header and Footer.
- Cut the phone out of the black-background mockup, save as optimised WebP and upload as a CDN asset pointer under src/assets/additive-checker/.
- Additives sheet rendered as real text over the image so it stays sharp and readable; additive names checked against src/services/score/additives.ts.
- New Scanners column with the link added in src/components/nura/footer.tsx; Playwright check at 1280 and 390.
