# Tidy the footer

## Change
Reduce the footer from six link columns to two: **Product** and **Company**, plus the existing legal row and copyright.

### Product column
- How Nura Works -> `/how-nura-works`
- Nura Score -> `/nura-score`
- Scan -> `/scan`

Drop "Score Explained" and "Recommendations" from the footer (pages still exist, just not linked here).

### Company column
- About -> `/about`
- Methodology -> `/methodology`
- FAQ -> `/faq`
- Contact -> `/contact`

### Removed columns (pages stay live for SEO via sitemap and in-page links, just not in the footer)
- Food
- Supplements
- Compare
- Learn

## Layout
Keep the existing centered layout: logo + tagline, then a single centered row with the two columns side by side, then the legal row (Privacy, Terms, Cookies), then the copyright line. No other files change.

## File
`src/components/nura/footer.tsx` only.
