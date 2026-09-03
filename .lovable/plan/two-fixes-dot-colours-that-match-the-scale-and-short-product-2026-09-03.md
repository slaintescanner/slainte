# Two fixes: dot colours that match the scale, and short product names

## 1. Why the dot and the bar disagree

They are coloured from two different sets of numbers.

- The **bar** uses the presentation breakpoints in `NUTRIENT_SCALES`
  (`thresholds.ts`): sugars 0 / 9 / 18 / 31 / 45, protein 0 / 3 / 6 / 8 / 10+.
- The **dot** uses the Nutri-Score component points for that nutrient
  (sugar points start stepping at 3.4 g, protein at 2.4 g), bucketed into
  green / yellow / orange / red.

In your screenshot: sugars 5.3 g sits in the bar's green segment but earns 2
Nutri-Score sugar points, so the dot is yellow. Protein 4.2 g sits in the bar's
orange segment but also earns 2 points, so that dot is yellow too. Each is
right against its own scale, which is exactly the problem.

### What changes

The bar becomes the single source of truth for the row:

- The dot takes the colour of the segment the value actually falls in — same
  four colours, reversed for higher-is-better nutrients (fibre, protein).
- The one-line verdict is keyed off that same segment, so "Low in sugars" can
  never sit beside a yellow dot.
- Because grouping follows the dot, sugars 5.3 g becomes green and moves to
  Positives; protein 4.2 g becomes orange and moves to Negatives.
- Salt keeps its override: at or above the existing high-salt cutoff it is red
  regardless of segment. The additives row has no bar and keeps its current
  additive-concern colour.

The Sláinte Score itself is untouched — only the panel's colour and wording.

## 2. Short product names

The product heading currently glues brand + name + category together, which is
how "Duneen Greek style 0% fat natural Irish yogurt milk" happens.

New rule for the displayed title:

- Brand once, then the product name with the brand removed if it repeats.
- Drop the category suffix entirely.
- Strip trailing marketing/spec fragments: percentages ("0% fat"), nationality
  words ("Irish"), and generic tails ("natural", "milk", "product").
- Cap at roughly 5 words / 40 characters, trimmed on a word boundary.

Result: **Duneen Greek style yogurt**. The full source name still drives the
page metadata and search, only the on-screen heading is shortened.

## Technical notes

- `src/services/score/nutrientPanel.ts`: add a segment lookup (value ->
  index 0-3 against a `NUTRIENT_SCALES` entry) plus a `direction`-aware map from
  index to `Concern`; use it for energy, sugars, saturated fat, salt, fibre and
  protein in place of `negativeConcern`/`positiveConcern`, and select the verdict
  from the same index.
- `src/components/nura/nutrient-panel.tsx` needs no change; `dotClass` already
  maps the four concerns to the four bar colours.
- New pure helper `src/services/products/displayName.ts` with
  `shortProductName(product)`; used at `src/routes/product.$barcode.tsx:113`
  instead of the brand/name/category join, and reused by the scan/history list
  titles so they match.
- `thresholds.ts`, `foodScore.ts`, `nutriScore2023.ts` and the ingest/normalise
  layer stay read-only.
