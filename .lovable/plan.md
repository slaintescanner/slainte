# Additives master: file it and load all 308 records

Put the master document on file in the project, load the full 308-record dataset into the backend, and point the scanner's additive lookup at that data instead of the small hard-coded list. Current structure stays: same score card, same coloured dots (relabelled as attention), same panels.

## 1. Keep the doc on file

Save the handoff document to `docs/additives-master.md` so the rules, source hierarchy, and AI guardrails live in the repo and can be re-read quickly. No app UI change from this step.

## 2. Additives table in the backend

Create `nura_additives` with the fields from the doc (e-number, name, category, functional class, attention score and band, flags, review level, EU food status, regulatory note, plain-English explanation, lookup key, aliases, confidence fields, AI allowed/prohibited claims, sources, last reviewed). Public read access only, no writes from the app.

Import all 308 rows exactly as supplied, no edits to individual records.

## 3. Deterministic lookup

Normalise any of `E330`, `E 330`, `e-330`, `e330` to the same lookup key, plus the alias list from each record. No fuzzy guessing from chemical names.

The lookup is loaded once and cached, so scanning stays instant.

## 4. Attach the scanner and score to the data

The existing additive engine keeps its shape, but the record it returns now comes from the imported dataset:

- name and plain-English explanation come from the record, so no more bare E-numbers
- the coloured dot comes from the record's attention band and review level, mapped onto the four levels the UI already uses (risk-free, low, moderate, high) and labelled as attention rather than risk
- flags from the record surface as short chips where relevant: EU colour warning, sulphites, nitrites, phenylalanine, animal-derived
- E171, E161g and similar keep their "not currently authorised for EU food" note so they are recognised without being presented as approved

Wording follows the doc: attention level and function, never "safe" or "unsafe", and no per-additive percentage shown to the user.

Nutrition weighting and the big score are unchanged in this pass. The attention score is used to place additives on the existing four-level scale, not shown as a number.

## Technical notes

- Migration creates the table with public SELECT grants for anon and authenticated, RLS enabled, plus indexes on functional class, attention score and EU status.
- The 308 rows load through the migration itself so a fresh environment has them.
- `src/services/score/additives.ts` swaps its inline record map for the imported dataset behind the same exported functions (`additiveByCode`, `assessAdditives`, `ADDITIVE_PENALTY`), so `foodScore.ts`, `score-card.tsx` and `additive-breakdown.tsx` need no structural change.
- Band and review level map to the existing concern levels: low attention plus low review to risk-free or low, moderate attention to moderate, higher attention or high review to high.
- No em dashes in any copy.
