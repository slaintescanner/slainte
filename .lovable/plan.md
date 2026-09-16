# One-line verdicts on every product

The Mars line — "A chocolate bar in protein clothing." — works because it names the gap between how a product presents itself and what is actually inside. Right now that line only exists as fixed copy in the homepage demo. Every real product page instead shows a generic tier line: "Good for you.", "Best kept occasional.", "Avoid."

The plan: give every scanned product its own one-liner, generated from that product's real numbers and its own name — never invented, never AI-written, always reproducible for the same product.

## How the line is chosen

A small rules library reads what the score already knows (sugars, saturated fat, salt, fibre, protein, additives, sweeteners, processing level, ingredient risk flags) plus the words on the product's own name and category. The first rule that fits wins; the rest are ignored.

Rules fall into four families:

1. **Claim versus reality** — the product's name promises one thing and the numbers say another. This is where the Mars line comes from.
   - "protein" in the name + high sugars -> "A chocolate bar in protein clothing."
   - "light" / "low fat" + high sugars -> "Fat came out, sugar went in."
   - "natural" / "no nasties" + several additives -> "Natural on the front, a lab list on the back."
   - "kids" / "junior" + high sugars -> "Sold for children, sweetened like a dessert."
   - "fruit" / "juice" / "smoothie" + high sugars, low fibre -> "Fruit without the fruit's brakes."
   - "sugar free" / "no added sugar" + sweeteners -> "The sugar left, the sweeteners moved in."
   - "wholegrain" / "granola" / "oat" + high sugars -> "Breakfast with a dessert's sugar load."

2. **One dominant driver** — no claim gap, but one number decides the score. "Salt is the whole story here." / "Sugar is doing all the damage." / "Saturated fat is what pulls this down."

3. **Genuinely good** — "Short list, real food, nothing hiding." / "High in fibre and low in the things that count against it."

4. **Cosmetics and cleaning products** — driven by the ingredient list instead: "One harsh ingredient decides this whole score." / "Fragrance blend is the main thing to note." / "A short, mild list."

If nothing fits with confidence, the existing tier line is used, so no page is ever left with a line that does not match its own data.

## Where it appears

- Product result page, directly under the score band — replacing the generic tier line as the headline sentence.
- Cosmetic and household result pages, in the same position.
- Scan history rows, as the one-line summary under each product name.

The detailed factual explanations below the score are untouched.

## Guardrails

- Every line is derived from stored values for that exact product; nothing is fabricated or estimated.
- A claim rule only fires when the claim word is genuinely in the product's own name or category, and the contradicting number is over the threshold the scoring engine already uses.
- No health advice or medical claims; the lines describe the product, not the person.
- Same product, same line, every time.

## Technical notes

- New `src/services/score/oneLiner.ts`: `productOneLiner(product, score, panel)` for food and `cosmeticOneLiner(product, result)` for non-food. Ordered rule list, each with a predicate over existing typed score data plus a name/category keyword test; returns the tier verdict as the fallback.
- Thresholds are read from `src/services/score/thresholds.ts` — no new cutoffs introduced.
- `score-hero.tsx` and `cosmetic-score-hero.tsx` take the line as a prop; `product-score-view.tsx` computes it. `scan-list.tsx` uses the stored breakdown to render the same line for history rows.
- Rule coverage is checked by running the generator across the products already in the database, to confirm the claim rules fire only where intended and that the fallback rate is low.
