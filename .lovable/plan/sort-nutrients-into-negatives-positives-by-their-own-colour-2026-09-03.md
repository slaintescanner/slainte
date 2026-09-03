# Sort nutrients into Negatives / Positives by their own colour

Right now Energy, Sugars, Saturated fat and Salt are always listed under
Negatives, even when the product is green on all four — which is why the Greek
yogurt shows "Light in energy", "Low in saturated fat" and "Low in salt" as
negatives. Fibre and protein already move between the two groups.

## What changes on screen

A nutrient row is placed by the colour it already has, not by which side of the
Nutri-Score maths it comes from:

- Green row (no concern) -> Positives
- Amber / orange / red row -> Negatives

So for the Greek yogurt scan:

```text
Positives   Energy 45 kcal      Light in energy            green
            Saturated fat 0.1 g Low in saturated fat       green
            Salt 0.13 g         Low in salt                green
            No additives                                   green

Negatives   Sugars 5.3 g        A moderate amount of sugars amber
            Fibre 0.5 g         Little fibre                amber
```

Wording, values, scale bars, expandable rows and the additives row all stay
exactly as they are. Sorting stays worst-first in Negatives and
strongest-first in Positives. If a group ends up with no rows, its card is not
shown.

## Nothing about the score changes

This is placement and grouping only. The Sláinte Score, the Nutri-Score
component points, the cutoffs and the additive levels are untouched — a
nutrient's colour is already decided by the existing thresholds, this just
reads that colour to choose the group.

## Technical notes

- `src/services/score/nutrientPanel.ts`: build each row once, then push it to
  `positives` when `concern === "none"` and to `negatives` otherwise, replacing
  the current fixed-side pushes and the ad-hoc `points >= 1` checks for fibre
  and protein.
- `src/components/nura/nutrient-panel.tsx`: only change needed is to skip
  rendering a card when its list is empty (if it doesn't already).
- `thresholds.ts`, `foodScore.ts`, `nutriScore2023.ts` are read-only here.
