# Healthy diet context on the product page

Add a plain-language "for a healthy diet" layer to the product result, judged against EU Reference Intakes. The Sláinte Score itself does not change: every current score stays exactly as it is today.

## What the user sees

Under the score, above the Negatives and Positives sections, a short row of context chips in the style of the reference screenshot:

- "6 additives"
- "Too sweet"
- "Too caloric"
- "Too salty"
- "High in saturated fat"

Only the chips that apply appear. A product with nothing to flag shows a single positive chip such as "Fits a balanced diet" instead. When the product has no nutrition data the row is replaced by "Not enough label data to judge this."

Each existing nutrient row also gains one extra grey line stating what the value means for a day, for example "One 100 g portion is 38 percent of an adult's daily sugar intake." Same rows, same colours, same dots as now.

## How the judgement is made

EU Reference Intakes for an average adult, the figures already printed on Irish and EU packs:

- Energy 2000 kcal
- Sugars 90 g
- Saturated fat 20 g
- Salt 6 g
- Fat 70 g
- Protein 50 g
- Fibre 30 g as a positive reference

A nutrient is flagged when 100 g of the product uses a large share of the day's allowance. The chip wording is picked from a small band table (for example sugars at or above 25 percent of the day reads "Too sweet", energy at or above 25 percent reads "Too caloric"). Additives reuse the counts and concern levels already computed by the scoring engine, so the chip and the additive rows can never disagree.

## Technical notes

- New module `src/services/score/dailyReference.ts` holding the RI values, the percent-of-day helper and the chip band table, in the same style as `thresholds.ts`.
- New presentational component `src/components/nura/diet-context.tsx` rendering the chip row, used from `src/routes/product.$barcode.tsx` between the score card and the nutrient panel.
- `src/services/score/nutrientPanel.ts` gains a `percentOfDay` and `dailyLine` field per row; existing grouping, colours and verdict text are untouched.
- No change to `foodScore.ts`, `thresholds.ts` band cutoffs, weights, caps or floors, so no cached or historic score moves.
- No new database tables and no extra network calls: everything derives from nutrition values already stored.
- Portion-based judgement (one biscuit, a spoon of mayo) is deliberately out of scope here and stays a later step.
