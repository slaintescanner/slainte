# Catalogue data quality

Source: `src/services/products/dataQuality.ts`, scoring eligibility checks and `scripts/audit-catalogue.ts`.

Data completeness is separate from nutritional or ingredient assessment. It has complete, good, partial, limited and insufficient categories. Do not display a completeness rating as the Sláinte Score.

The audit script consumes a full JSON export and calculates with existing scoring paths without changing labels. Report scorable coverage, missing values, plausibility warnings and independently verified label quality separately. Do not invent missing information to increase coverage.
