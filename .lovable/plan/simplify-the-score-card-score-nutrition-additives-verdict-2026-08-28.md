# Simplify the score card: score, nutrition, additives, verdict

## Problem
The score card shows the same three numbers twice (once as 0-100 bar values, once as "X of Y points"), plus the headline score. Too many numbers to follow. You just want the verdict.

## What stays
1. **The big Nura Score** (e.g. 42 / 100) with its band label ("Poor", "Good", etc.) and the good/bad verdict tone (green, amber, orange, red). This is the single headline number.
2. **The critical-ingredient warning** if one is present (the red "high concern" callout).
3. **Nutrition summary** - the existing nutrition table (energy, fat, sugar, salt, etc.) already shown separately on the product page. No extra nutrition bar or number inside the score card.
4. **Additives breakdown** (`AdditiveBreakdown`) - the list of each additive with its risk dot, name, and short explanation. This is the verification layer that lets you see why the score is what it is.
5. **One short verdict line** under the big score - e.g. "Good for you", "Be careful", "Avoid" - in plain words, no numbers.

## What is removed
- The entire "How the score is built" block in `score-card.tsx`:
  - The three weighted bars (Nutrition 70%, Ingredients 20%, Quality 10%) with their 0-100 numbers.
  - The duplicated "X of Y points" bullet list underneath.
  - The "Nutrient profile grade X for the Y category" note.
- The per-additive deduction chips (`-32`, `0`) and the "Additive part of the score: X / 100" total in `additive-breakdown.tsx`. Keep each additive's risk dot and label, drop the running point math.

## Result on screen
```text
Nura Score
   42
 / 100
 Poor
 Be careful - several risky additives.
[high concern callout if any]

Additives
 (e322) Lecithin           [green dot] No risk on file
 (e320) BHA                [red dot]   High risk
 ...
```

One headline number, plain-language verdict, then the two things that let you judge it yourself: the nutrition table and the additive list. No em dashes.

## Technical notes
- Files: `src/components/nura/score-card.tsx`, `src/components/nura/additive-breakdown.tsx`.
- Presentational only; scoring engine and `NuraScoreResult` data unchanged.
- Verify on a product page (Nutella 3017620422003) at mobile viewport with Playwright.
