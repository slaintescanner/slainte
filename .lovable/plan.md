# Yuka-style Negatives and Positives sections

Turn the nutrient list on the product page into two clearly headed sections, where each row can be opened to reveal a colour-graded scale showing where this product sits.

## What changes on screen

Two distinct cards:

- **Negatives** — with "per 100 g" on the right of the heading
- **Positives** — same heading treatment

Each row keeps the icon, bold nutrient name, grey one-line verdict, the value and the coloured dot, and gains a chevron. Tapping a row expands it to show a horizontal bar split into four coloured segments (dark green, light green, orange, red) with the boundary numbers underneath and a small triangle marker at the product's value.

```text
Negatives                                 per 100 g
  (flame) Energy                       822 kcal  (red) ^
          Too caloric
          [==dark green==|=light green=|=orange=|=red=]  <- marker
          0        160         360        560      800+
```

Rows with no meaningful scale (e.g. "No additives") show a tick or the count only, with no bar.

Both section cards stay independently collapsible as they are today, and every row inside is independently expandable.

## Scoring shown per category

Each row's segment boundaries come from a per-nutrient scale table, and the marker plus dot colour is derived from where the value falls on that scale — so the colour on the bar and the dot always agree. Scales (per 100 g), matching the Nutri-Score bands already used by the engine:

- Energy: 0 / 160 / 360 / 560 / 800+ kcal
- Sugars: 0 / 9 / 18 / 31 / 45 g
- Saturated fat: 0 / 2 / 5 / 8 / 10 g
- Salt: 0 / 0.46 / 0.92 / 1.62 / 2.3 g
- Fibre (positive, reversed): 0 / 1.5 / 3.5 / 5 / 6+ g
- Protein (positive, reversed): 0 / 3 / 6 / 8 / 10+ g
- Additives: count only, no bar

This is presentation only. The Sláinte Score itself, its weights and its bands are untouched.

## Technical notes

- `src/services/score/thresholds.ts` — add a `NUTRIENT_SCALES` table (segment breakpoints + direction) as the single source for the bars.
- `src/services/score/nutrientPanel.ts` — extend `NutrientPanelRow` with an optional `scale` (numeric value, breakpoints, direction) built from that table; keep existing verdict and concern logic.
- `src/components/nura/nutrient-panel.tsx` — add section headers with the "per 100 g" suffix, a nested per-row accordion, and a small `ScaleBar` component using the existing `risk-*` colour tokens.
- Verify with Playwright on a scanned product page that both sections render and rows expand correctly.
