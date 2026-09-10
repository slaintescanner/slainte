# Fix "Not rated yet" ingredients

## What's wrong now

On a cosmetic result, any ingredient Sláinte doesn't recognise is shown with a grey dot and the words "Not rated yet". Because the reference list only covers about 40 patterns, ordinary label items — plain oils, butters, vitamins, thickeners, pH adjusters, common preservatives and emulsifiers — fall through and look like gaps in our knowledge. A long list of grey rows makes the whole result feel unfinished, even when the product is fine.

A second cause: the ingredient splitter sometimes turns non-ingredient text on the pack (manufacturer name, address, "Made in ...") into a row, which can never be rated.

## What changes

1. **Widen the reference list** so the everyday building blocks of personal-care labels are recognised and rated in plain English. Families to add:
   - plant oils and butters (sunflower, olive, coconut, argan, jojoba, shea, cocoa)
   - fatty alcohols and emulsifiers (cetyl, cetearyl, stearyl, glyceryl, sorbitan, polysorbate)
   - vitamins and actives (tocopheryl acetate, retinyl, ascorbyl, biotin, ceramides, peptides)
   - thickeners and gums (cellulose, hydroxyethylcellulose, carrageenan, sclerotium gum)
   - pH and buffer agents (potassium hydroxide, triethanolamine, sodium carbonate, phosphates)
   - mild preservatives and chelators not yet covered (benzyl alcohol, dehydroacetic acid, sodium phytate, ethylhexylglycerin)
   - common fragrance allergens declared by name (limonene, linalool, citronellol, geraniol, coumarin, hexyl cinnamal) — rated the same way as fragrance
   - sunscreen filters (zinc oxide, titanium dioxide, avobenzone, octocrylene, homosalate, oxybenzone) at their real risk levels
   - mineral pigments and micas
   Each new entry gets a risk level, a short "what it does", and a plain-English line — same shape as the existing entries, no change to the data structure.

2. **Stop non-ingredients becoming rows.** Cut the list at pack text that marks the end of the ingredient statement (a manufacturer name, an address, "Distributed by", "Made in", a website or a phone number), and drop fragments that are clearly not ingredient names.

3. **Better fallback wording.** When something genuinely is not in the reference, the row reads "Not in our reference yet" with a short line saying it isn't counted for or against the score, rather than the current phrasing which reads like a rating.

4. **Scoring stays as it is.** Unrecognised ingredients still carry no deduction, and every existing risk level, cap and deduction weight is untouched — the change only affects how many ingredients get recognised.

## Technical notes

- `src/services/score/cosmeticIngredients.ts`: append new `KNOWN` patterns (ordered specific → general, since first match wins), tighten `splitCosmeticIngredients` with a trailing-pack-text cut and a fragment filter, and update the unknown-entry explanation.
- `src/components/nura/cosmetic-ingredients.tsx`: relabel the unknown state.
- `src/services/score/cosmeticScore.ts`: unchanged.
- Verify against the two real labels already in the project (Dove Deep Clean body wash `0011111014145` and the Bondi Sands serum `0810020171792`) and confirm their scores and band do not shift unexpectedly.
