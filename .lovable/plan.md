# Plain-language health effects for flagged ingredients

Right now, tapping a flagged ingredient explains *why it is rated* (sensitiser, restricted in the EU,
endocrine concern). It does not say, in plain words, **what the concern is about for a person**. Add
that as a short one-liner.

## What changes

Each flagged ingredient gains one extra short line, shown first when the row is expanded, in the
style of:

- BHT — "Animal studies link high exposure to hormone and fertility effects; the EU keeps reviewing it."
- Isothiazolinone preservatives — "A common cause of itchy, red contact allergy that can flare for years once triggered."
- Formaldehyde releasers (DMDM Hydantoin) — "Slowly releases formaldehyde, which can irritate skin and airways and is a known carcinogen."
- Longer-chain parabens — "Weak hormone-like activity in lab studies; the ones with the strongest evidence are restricted in the EU."
- Fragrance — "Undeclared scent chemicals are one of the top causes of cosmetic allergy and rashes."

Coverage: every high and moderate ingredient in our reference gets a line. Low and no-risk entries
keep their existing text — there is no meaningful effect to state.

## Wording rules

- One sentence, under about 20 words, no jargon.
- Says what evidence exists and how strong it is: "linked to", "in animal studies", "a common cause of".
- Never states a certainty the evidence does not support, and never claims a single wash harms anyone.
- Each line is checked against authoritative sources (EU SCCS opinions, EU Cosmetics Regulation
  restrictions, IARC, national health bodies) before it is written. If a claim cannot be supported,
  the line is left out rather than softened into something vague.

## Where it shows

- Product page ingredient rows: the effect line in bold above the existing "why we rate it" text.
- Homepage "Not just food" demo: the two high-risk Dove ingredients each show their effect line under
  the risk label, so the section demonstrates the real behaviour.

## Technical notes

- Add an optional `effect?: string` to `CosmeticIngredientEntry` and to each high/moderate entry in
  `KNOWN` in `src/services/score/cosmeticIngredients.ts`; carry it through `assessCosmeticIngredients`.
- Render it in `src/components/nura/cosmetic-ingredients.tsx` inside `AccordionContent`, above `role`
  and `explanation`.
- Mirror the two Dove lines in `src/components/nura/cosmetic-phone-demo.tsx` (hardcoded demo data,
  as with the other phone demos).
- Research the claims with web search before writing them; cite nothing in the UI, but keep the
  sources in the commit reasoning.
- Verify with typecheck, build, and a Playwright pass over `/` and `/product/0011111014145`.
