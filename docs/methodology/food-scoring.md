# Food scoring

Source: `src/services/score/foodScore.ts`, `thresholds.ts`, `nutriScore2023.ts`.

The current weighted calculation combines normalised nutrition (55%), ingredient assessment (30%) and quality signals (15%). The final score applies separate sweetener deductions and category-specific caps/floors. Do not relabel the 15% component as additives: the code names it quality.

Food normally requires energy, sugars, saturated fat and salt per 100 g (or appropriate liquid basis), a usable ingredient list and category. Confirmed photographed labels and plain fresh foods have defined exceptions. Undeclared salt may default to zero only in qualifying single-ingredient foods; other missing values are not invented.

The sweetener rule deducts 7 points for the first, 5 for each subsequent distinct artificial sweetener, capped at 17; qualifying sub-ingredient-only occurrences take half the deduction rounded down. The additive component has a floor of 40. Standard nutrition headroom is 15 points, suspended for specified categories; artificially sweetened products cannot reach Excellent under the standard cap. See actual code for subsequent scoped exceptions and rule ordering.

Keep serving presentation separate from per-100 g scoring and update the public methodology and tests whenever rules change.
