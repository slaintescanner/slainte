# Cosmetic scoring

Source: `src/services/score/cosmeticScore.ts`, `cosmeticIngredients.ts`, `cosmeticExtraRatings.ts`.

The current ingredient approach starts from 100 and applies concern-based deductions at full weight: high 30, moderate 12, low 4, none 0. Position weighting is 1 for the first five entries, 0.85 for the next five, 0.3 for later entries in the bottom third and 0.7 otherwise. The total deduction ceiling is 85; declared non-high fragrance allergens share a capped 8-point deduction. High-risk caps are 49 and 24 for multiple high-risk ingredients.

Distinguish contact sensitisation from systemic concerns. INCI position is a proxy, not a measured concentration, and ordering rules limit precision. Report unrated ingredients and confidence. Non-food classification precedes ambiguous food wording, including household-product rules.

Use the current code and public methodology for exact behaviour; do not treat a score as a safety guarantee.
