# Make the dot colour match the segment the value sits in

## Why they disagree today

The dot and the bar are coloured from two different sets of numbers.

- The **bar** uses the presentation breakpoints in `NUTRIENT_SCALES`
  (`thresholds.ts`): sugars 0 / 9 / 18 / 31 / 45, protein 0 / 3 / 6 / 8 / 10+.
- The **dot** uses the Nutri-Score component points for that nutrient
  (sugars point steps start at 3.4 g, protein steps at 2.4 g), then buckets
  those points into green / yellow / orange / red.

So in the screenshot:

- Sugars 5.3 g sits in the bar's first (green) segment, but earns 2 Nutri-Score
  sugar points, which the panel buckets as yellow.
- Protein 4.2 g sits in the bar's second-from-left (orange) segment, but earns
  2 protein points, which the panel also buckets as yellow.

Both are "correct" against their own scale, which is exactly the problem: the
user sees one number and two different verdicts.

## What changes

Make the bar the single source of truth for the row's colour and wording:

- The dot takes the colour of the segment the value actually falls in, using the
  same four colours in the same order as the bar (green / yellow / orange / red,
  reversed for higher-is-better nutrients like fibre and protein).
- The one-line verdict is keyed off that same segment, so "Low in sugars" can no
  longer appear next to a yellow dot. Wording per segment stays in the existing
  style: best segment "Low in sugars" / "Good source of protein", then moderate,
  then high.
- Because groups are chosen by concern, this also fixes placement: sugars 5.3 g
  becomes green and moves to Positives; protein 4.2 g becomes orange and moves
  to Negatives.
- The additives row has no bar and keeps its current additive-concern colour.

Salt keeps its extra rule: at or above the existing `saltHigh` cutoff it is
always red, even if the bar segment would be softer.

## Not a scoring change

The Sláinte Score, Nutri-Score points and additive penalties are untouched.
Only the panel's dot colour and verdict line change, so the row now reads
consistently with the bar underneath it.

## Technical notes

- `src/services/score/nutrientPanel.ts`: add a helper that returns the segment
  index (0-3) for a value against a `NUTRIENT_SCALES` entry, plus a
  `direction`-aware mapping from segment index to `Concern`. Use it for energy,
  sugars, saturated fat, salt, fibre and protein instead of
  `negativeConcern(points)` / `positiveConcern(points)`, and pick the verdict
  from the same index. `negativeConcern`/`positiveConcern` and the points
  lookups drop out of this file.
- `src/components/nura/nutrient-panel.tsx` needs no change: `dotClass` already
  maps the four concerns to the four bar colours.
- `thresholds.ts`, `foodScore.ts`, `nutriScore2023.ts` stay read-only.
