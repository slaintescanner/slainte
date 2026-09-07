# Sláinte Methodology — Full Write-Up (for sign-off)

This is the complete methodology as the app actually behaves today: how a product gets a 0–100 Sláinte Score, and how better products get chosen. Nothing here is a proposed change — it is a written record of the live rules so you can lock, tweak or reject them. Nothing is decided by AI; every number below is fixed logic.

## 1. What the score is

One number, 0–100, for a food or supplement, plus a plain verdict. Four bands only:

| Band | Range | Verdict shown |
| --- | --- | --- |
| Excellent | 75–100 | Good for you. |
| Good | 50–74 | Mostly good for you. |
| Poor | 25–49 | Best kept occasional. |
| Bad | 0–24 | Avoid. |

Everything is judged per 100 g or 100 ml, so two products are always compared on the same footing.

## 2. The three parts of the score

The score is a weighted blend of three parts, each itself scored 0–100:

- **Nutrition — 55%.** The nutrition table.
- **What's in it — 30%.** The additives found on the label.
- **How processed it is — 15%.** Processing level, ingredient list length, fibre.

### Nutrition (55%)
Built on the official 2023 European nutrient profiling model, with separate scales for regular food, drinks, cheese and fats/oils. Points against for calories, sugar, saturated fat and salt; points back for fibre, protein and fruit/vegetable/pulse content. Protein points don't count for products already heavy on the negatives (cheese excepted). Two Sláinte deviations:
- The salt scale continues past 4 g per 100 g, so table salt no longer looks the same as a salty sauce.
- The result is converted to 0–100 rather than an A–E letter.

### What's in it (30%)
Starts at 100 and loses points per additive, based on the 308-record Sláinte additives file (attention level, review level, EU status):
- Low attention: −4 · Moderate: −14 · High: −32
- More than six additives: −2 for each extra one
- Floor of 40 — one ingredient can never wipe out an otherwise good product
- No ingredient list and no additive data at all scores 55, not 100. Unknown is neutral, never clean.
E-numbers are also read straight out of the ingredients text, plus common printed names (silicon dioxide, ferrocyanides, magnesium carbonate), because source databases often miss them.

### How processed it is (15%)
Starts at 60. NOVA 1 +40, NOVA 2 +25, NOVA 3 +8, NOVA 4 −12. Fibre 6 g+ adds 10. Five ingredients or fewer adds 10; over twenty removes 10.

## 3. Artificial sweeteners
Handled separately, because a sweetener blend is a property of the whole product, not its nutrition table. Taken off the final score: −7 for the first, −5 for each additional, capped at −17 total. An artificially sweetened product is also never presented as Excellent (capped at 74).

## 4. Guard rails (the honesty layer)
Without these, a short clean ingredient list flatters junk food.

- **Headroom:** a product finishes at most 15 points above its own nutrition score.
- **Headroom is switched off entirely** for salt/seasonings, sauces and condiments, savoury snacks, sweet bakery, and for any product where one nutrient is extreme (salt 5 g+, sugar 50 g+, saturated fat 40 g+ per 100 g).
- **Sauces, dressings, condiments:** capped at 49 (Poor) when dense — fat 20 g+, or salt 1.2 g+, or sugar 15 g+.
- **Crisps and savoury snacks:** capped at 49 when fat 17 g+ or salt 1 g+.
- **Donuts, cakes, pastries, biscuits, sweets, chocolate bars:** capped at 24 (Bad) when sugar 10 g+ or saturated fat 3 g+. Missing nutrition doesn't get them out of it — a donut is still a donut.
- **Whole foods floor of 55:** an unprocessed, additive-free, one- or two-ingredient food (honey, nuts, olive oil, plain yoghurt) never ranks below a processed snack because one natural nutrient runs high. Never applies to condiments, seasonings, snacks or sweet bakery.

Products are sorted into these groups by name, brand and category words, not by guesswork on nutrition alone.

## 5. Confidence
Four checks: nutrition figures, ingredients, category, source. All four = High, three = Moderate, fewer = Low. Confidence is shown, never used to move the score.

## 6. What the user reads
- Nutrients split into "Good stuff" and "Watch outs" purely by each row's own colour.
- Each row shows the real value plus a four-colour scale, so the dot and the bar always agree.
- Additives get their own expandable row with the file entry for each one.
- "Why this score" lists up to five factual lines drawn from the same rules above.
- A separate daily-diet context section uses EU Reference Intakes (2000 kcal, 90 g sugar, 20 g saturated fat, 6 g salt, 70 g fat, 50 g protein, 30 g fibre). Context only — it never changes the score.

## 7. Recommendations ("Better choices?")
A separate system. It never touches the score; it only reads it.

Purpose is preserved: a protein bar is only ever compared with other protein bars, inside a ~140-subcategory taxonomy. Candidates are excluded when they're a different purpose, dietary-incompatible, the same barcode, or below acceptable data confidence.

Surviving candidates are ranked on:

| Factor | Weight |
| --- | --- |
| Same purpose / subcategory | 30% |
| Fixes the scanned product's specific weaknesses | 25% |
| Higher Sláinte Score | 20% |
| Cleaner ingredients | 10% |
| Dietary match | 5% |
| Available in Ireland | 5% |
| Similar price | 5% |

Rules: maximum three shown; a candidate must beat the scanned product by at least 6 points; brand is neither boosted nor blocked; every claim must be a measurable difference from real data ("14 g less sugar", "no artificial sweeteners"); slots are never padded. When nothing genuinely better exists it says so.

**Current state:** the database, taxonomy, category rules and these settings exist. The engine that fills the cards is not built yet, so the section currently shows the honest fallback for every product.

## 8. What the score is not
Not medical advice, not a diagnosis, not a personalised plan, not a guarantee. Small gaps (81 vs 82) are not presented as meaningful.

## 9. Version
Methodology 1.0 — weights 55/30/15, four bands, guard rails as above. Recommendation algorithm v1, rule set 1.

---

## If you approve this

1. Publish this as the locked methodology on `/methodology`, replacing the current "weighting published once final" placeholder, and set the version to 1.0.
2. Tick the roadmap item for publishing the final weighting.
3. Tell me any numbers you want changed before it's published, and I'll change the rules and the page together so they never drift apart.
