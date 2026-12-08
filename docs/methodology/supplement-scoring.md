# Supplement scoring

Source: `src/services/score/supplementScore.ts`, `electrolytes.ts`.

Capsules, tablets, softgels and gummies are assessed through their formulation and declared ingredients, not by forcing a food nutrition panel. Ordinary bars and shakes with real nutrition panels stay on the food path. Verified electrolyte mixes have a dedicated detection path feeding the supplement scorer.

The current code uses ingredient concern deductions, confidence based on known ingredient coverage, a maximum total deduction of 85 and high-concern score caps of 49 or 24 for multiple high-concern ingredients. Sugar-led formats and electrolytes have specific rules. Unknown or inadequate formulations must not receive invented assessments.

See the code for exact classification, deduction and eligibility rules. A formulation score does not establish clinical efficacy, appropriate dosage or suitability for an individual.
