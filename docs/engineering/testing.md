# Testing

Existing tests are colocated with source, notably in `src/services/score/`, `src/services/products/`, `src/services/recommend/` and `src/lib/`. The project uses `bun test`.

Regression priorities:
- Scores, confidence, minimum-data gates, category caps and verified-label examples.
- Irish badge recognition and same-category Better Swaps.
- Product pages, scan history and consistent score display.
- Membership checks on server functions, not only UI gates.
- Journal examples, dates and established SEO routes.
- Mobile camera permissions, scan failure, auth, connectivity and payment flows when implemented.

Run lint/build and device smoke checks before merging runtime changes. No build or test suite was executed in this documentation-only pass.
