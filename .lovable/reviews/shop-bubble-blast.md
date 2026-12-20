# SuperValu shop bubble coverage check

## Result

365 unique product URLs collected from 60 search terms, taking up to six distinct results per term. These are search-term samples, not 60 verified aisles or a random whole-store sample. The searches include groceries, care products and supplements, and also returned some non-food Christmas crackers.

| Check | Count |
| --- | ---: |
| Product URLs opened | 365 |
| URLs with a page-reader report | 340 |
| URLs returning a score from the bubble's service | 297 |
| Success rate across all sampled URLs | 81.4% |
| Scored from page label | 296 |
| Scored from catalogue | 1 |
| No score | 68 |
| Scoring-service request errors | 0 |

Both the URL-only request and the collected-page request were sent to the signed-in local `/api/public/app/shop-score` operation. A URL counts as scored if either returns `status: scored`. All 297 successes also succeeded with their collected-page request. The URL-only request scored one product.

## Remaining 68

| Failure group | Count |
| --- | ---: |
| No page-reader report | 25 |
| Report received, but no accepted ingredient list | 37 |
| Accepted ingredients, but no valid nutrition table | 3 |
| Ingredients and some nutrition parsed, but no score | 3 |

The 25 missing reports are not proof that the site has no label: the watcher can suppress reports with no detected label signal, and collection or page behavior can also affect results. They were not individually retried in this run.

The 37 rejected or absent ingredient lists include fresh milk, eggs, fresh meat, honey, olive oil and other staples. In inspected collected examples, fresh milk has nutrition without an Ingredients section; still water has an ingredient section but a mineral table rather than a per-100-ml food panel; Barry's tea has ingredients without a food nutrition table. Do not extrapolate these inspections to every failure or infer missing values.

The three accepted-ingredient/no-table reports are sparkling water, Barry's Green Tea & Lemon and Nescafe Azera Americano.

The final three failures are two Heinz Tomato Ketchup sizes, whose collected tables have no saturated-fat row, and Sol Fine Herbs Topped Hummus, whose table has no numerical salt figure. These are incomplete panels for the existing food scoring gate, not scoring-service errors. No values were invented or scoring rules changed for this test.

## Visible bubble check

In Quick view at 390 by 844, replayed actual local scoring-service responses through the app's network request, without changing app code:

- SuperValu Tomato & Mascarpone Pasta Sauce: bubble 68, score sheet opens with matching product name.
- SuperValu Irish Creamery Butter: bubble 35, matching score sheet.
- Benecol Kefir Strawberry Yogurt Drink: bubble 49, matching score sheet.
- SuperValu Fresh Milk: Check product, no invented score.

This checks response-to-bubble rendering and opening the sheet. Quick view cannot embed the retailer website, so it does not verify native WebView delivery, navigation races, or the installed iPhone experience.

## Limits

- Real retailer pages were read in headless Chromium with a phone user agent, not native iOS WebView.
- Only SuperValu was sampled in this run.
- The batch sends the last saved report, not the phone's complete sequence of partial reports and concurrent URL lookups.
- No reliable time-to-first-score measurements were collected.
- A returned score does not independently validate every retailer label, catalogue identity, ingredient rating or better alternative.
- No app scoring logic changed. The report is a coverage baseline, not a claim that every product should or does score.