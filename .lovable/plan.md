# Plain-English ingredient wording

The ingredient rows currently read like a regulator's notes: "endocrine disruptor", "sensitiser", "ethoxylated surfactant", "restricted to 1% in the EU". Rewrite every line so anyone can read it at a glance, without softening how serious anything is.

## What changes

For each flagged ingredient, three pieces of text get rewritten:

- **The name** on the row — say what it is, not its lab name where that helps ("Scent mix" rather than "Fragrance", "Foam booster" rather than "Ethoxylated surfactant").
- **The bold line** (what it means for a person) — one short sentence, everyday words, keeping the honesty about how strong the evidence is ("in animal tests", "linked to", "one of the most common causes of").
- **The paragraph underneath** — plain background, one or two short sentences, no jargon.

Examples of the before and after:

```text
Propylparaben
before: Acts weakly like oestrogen in lab studies, which is why these
        longer-chain parabens are restricted or banned in the EU.
after:  Behaves a little like the hormone oestrogen in lab tests. Europe has
        banned or limited the stronger ones in this family.

Methylisothiazolinone
before: A potent skin sensitiser and a leading cause of contact allergy...
after:  One of the most common causes of itchy, red skin reactions. Once your
        skin reacts to it, it tends to react again for years.

Phenoxyethanol
before: ...generally well tolerated, but can irritate the skin and is
        restricted to 1% in the EU.
after:  Keeps the product from going off. Fine for most people, but it can
        sting sensitive or broken skin. Europe caps how much can go in.
```

Every entry in the list gets the same treatment: the preservatives, the parabens, scent, the antibacterials, the sulfates and foam boosters, EDTA, silicones, PEGs, colours, alcohol, and the no-risk ones.

## One display fix

The screenshot shows a row titled "Parfum. Neutrogena Com. LA USA" — the manufacturer address printed after the ingredient list is being read as part of the last ingredient. Trailing company and address text gets stripped when the label is split into ingredients, so the row reads just "Scent".

## Scope

- Wording and label parsing only. No change to scores, risk levels, colours, or the four bands.
- Same set of flagged ingredients as today; nothing gets added to or dropped from the risk list.
- Same rewritten lines appear on real product pages and in the homepage demo, so they stay consistent.

## Technical notes

- `src/services/score/cosmeticIngredients.ts` — rewrite `name`, `effect`, and `explanation` for every entry in `KNOWN`; `match` patterns and `concern` values untouched.
- Trailing-address strip in the same file's ingredient splitter (drop segments after a company/address marker such as a trailing "Com.", "Ltd", "Inc", or a country/city tail on the final segment).
- `src/components/nura/cosmetic-phone-demo.tsx` — update the two hardcoded demo lines to match the new copy.
- Verify with a typecheck plus a look at `/product/0011111014145` (Dove) and the Neutrogena barcode from the screenshot.
