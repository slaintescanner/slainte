# One threshold table for bands, verdicts and colours

## Why

Right now the numbers behind every judgement on the score card are spread across three files, none of them agreeing with each other:

- The engine uses five bands (Excellent 90+, Very good 75+, Good 60+, Consider 40+, Poor below).
- The marketing "A score you can understand" section advertises four bands with different cutoffs (Excellent 90-100, Good 75-89, Okay 50-74, Poor 0-49).
- The colour of the big number switches at 75 / 50 / 25, which matches neither of the above.

So a 42/100 product shows the label "Consider", a colour from the moderate band, and a public page that calls 42 "Poor". All of it is plain deterministic code (no AI is involved in any score, band, verdict or reason line), so this is a tidy-up, not a rebuild.

## Decisions taken

Four bands, Yuka-style, with colour and label switching at the same points:

```text
75 to 100   Excellent   green
50 to 74    Good        amber
25 to 49    Poor        orange
 0 to 24    Bad         red
```

Verdict lines, one per band, plain words, no numbers:

- Excellent: "Good for you."
- Good: "Mostly good for you."
- Poor: "Best kept occasional."
- Bad: "Avoid."
- A high-concern ingredient overrides all four: "Avoid, contains a high concern ingredient."

## What changes on screen

- The big number, the band label and the colour always agree.
- The marketing score scale section shows the same four bands and cutoffs as the real engine.
- Product pages show "Poor" at 42/100 instead of "Consider".
- Nothing is added or removed from the card layout, and the score number itself is unchanged.

## Technical notes

- New `src/services/score/thresholds.ts` as the single source of truth: the band table (cutoff, name, colour token, verdict line) and the named nutrient cutoffs currently inlined in `buildReasons` (nutrition profile 75/55, sugars high 15 / low 5, salt 1.2, fibre 6).
- `src/services/score/types.ts`: `ScoreBand` becomes `"Excellent" | "Good" | "Poor" | "Bad"`, derived from the table rather than hand-written.
- `src/services/score/foodScore.ts`: `scoreBand` reads the table; `buildReasons` reads the named cutoffs. Scoring maths (Nutri-Score 2023, 70/20/10 blend, additive and quality scores) is untouched.
- `src/components/nura/score-card.tsx`: `verdict()` and `scoreTone()` both look up the table instead of duplicating cutoffs.
- `src/components/nura/score-scale.tsx`: rendered from the same table so it can never drift again.
- Check for any other reader of `ScoreBand` or the old band strings before finishing, then verify a product page at mobile width with Playwright.
