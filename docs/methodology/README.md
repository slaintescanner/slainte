# Sláinte scoring methodology

The canonical implementation is `src/services/score/`. The public methodology route uses category tabs for food, cosmetics and supplements, with worked examples drawn from real labels. Do not maintain a second scoring implementation in documentation or mobile.

- [Food scoring](food-scoring.md)
- [Supplement scoring](supplement-scoring.md)
- [Cosmetic scoring](cosmetic-scoring.md)
- [Additives reference](additives-master.md)
- [Scoring guardrails](scoring-guardrails.md)
- [Recommendation engine](recommendation-engine.md)

Current shared bands from `thresholds.ts`: Excellent 75–100, Good 50–74, Poor 25–49, Bad 0–24. Missing information may leave a product unscored. These are product assessment scores, not individual medical advice.
