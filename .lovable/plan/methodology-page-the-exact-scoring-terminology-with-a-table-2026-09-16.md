# Methodology page: the exact scoring terminology, with a table and charts

New section on the methodology page, sitting under the "Methodology in the open" card and above "Related guides". It spells out — in the app's real numbers, pulled from the scoring code itself so it can never drift — what makes up a score, what each percentage means, and why.

## What gets added

**1. "What the score is made of" — bar chart of the three parts**

Three horizontal bars, each labelled with its exact share and a one-line reason:

| Part | Share | What it measures | Why it carries this weight |
| --- | --- | --- | --- |
| Nutrition quality | 55% | Energy, sugars, saturated fat, salt against fibre, protein, fruit/vegetable/pulse content | It is the part of a product that is measured and comparable across every brand |
| Ingredients | 30% | Additives, artificial sweeteners, ingredient list length and known-concern ingredients | Two products with identical nutrition are not equal if one is a list of additives |
| Processing and quality signals | 15% | Degree of processing (NOVA), fibre and protein presence, organic status | A supporting signal, not a verdict on its own |

**2. "The four bands" — table**

The real cutoffs and wording: Excellent 75–100 "Good for you.", Good 50–74 "Mostly good for you.", Poor 25–49 "Best kept occasional.", Bad 0–24 "Avoid." — each row colour-dotted with the band colour used everywhere else in the app, plus its longer description.

**3. "The nutrition part in detail" — table plus small bar chart**

Explains the terminology honestly: the nutrition part uses the 2023 Nutri-Score nutrient profiling model. Negative points come from energy, sugars, saturated fat and salt; positive points from fibre, protein and fruit/vegetable/pulse content; the total is negative minus positive, then mapped onto 0–100. States the two Sláinte deviations already in the code: the salt scale continues past 4 g per 100 g so table salt cannot look like a salty sauce, and protein points are not counted for products already high in negatives (cheese excepted). A stacked bar shows negative versus positive contributions.

**4. "Rules that override the maths" — table of caps and floors**

The exact guardrails from the code, each with the reason: a product finishes at most 15 points above its own nutrition score; artificially sweetened products cap at 74 (never Excellent); dense sauces, dressings and condiments cap at 49; fried or extruded savoury snacks cap at 49; dense cakes, pastries and confectionery cap at 24; a single-ingredient, additive-free, unprocessed food never falls below 55; a high-concern ingredient overrides the band with "Avoid, contains a high concern ingredient."

**5. Buttons and illustrations**

- Four illustrated cards in the site's hand-drawn apple-mascot style, one per section above (weighing scales / colour bands / nutrition panel / rulebook), generated to match the existing principle icons.
- A row of buttons under the section: "See a scored example", "Sláinte Score explained", "Scan a product".

## Technical notes

- New section lives in `src/routes/methodology.tsx` between the "Methodology in the open" block and `<RelatedLinks>`, built from `Block` in `src/components/nura/page-shell.tsx`.
- All numbers read live from `src/services/score/thresholds.ts` (`SCORE_WEIGHTS`, `SCORE_BANDS`, `SCORE_CAPS`, `SCORE_FLOORS`, `CRITICAL_VERDICT`) — no hard-coded figures, so the page stays true if a weighting changes.
- Bars are plain divs with band colour tokens and `aria-label`/text values, not a charting library; tables use semantic `<table>` markup with a scrollable wrapper on narrow screens.
- Four new illustrations under `src/assets/methodology/`, matching the existing `src/assets/principles/` style.
- Mobile first: tables collapse to stacked rows below `sm`, bars stay full width.
