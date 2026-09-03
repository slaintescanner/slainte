# Sláinte Recommendation Database and Engine

Build the recommendation layer as a separate system that sits after the existing Sláinte Score. The score engine is not touched. No product data is invented: the catalogue is populated only from products already in the database (real scanned/imported records) plus a clearly marked verification pipeline.

## What the user will get

- On a product page, up to three "Better match" cards: short name, score, up to three measurable differences (e.g. "14g less sugar - 5g more protein - no artificial sweeteners") and one plain line of reasoning.
- If nothing genuinely comparable and better exists: "No clear upgrade yet. We couldn't find a comparable product that Sláinte considers meaningfully better." Slots are never padded.
- Same purpose, same subcategory. A protein bar only ever gets compared with other protein bars.

## Build order

### 1. Database (one migration)

Tables, all with `created_at`/`updated_at` + touch trigger, RLS enabled, public read for catalogue/rules/templates/settings, writes restricted to an admin role check:

- `recommendation_categories` - self-referencing parent/child taxonomy, ~120 seeded subcategories across bars, snacks, breakfast, spreads, dairy, bakery, sauces, meals, sweet foods, drinks, protein, supplements. Each row carries match keywords used for auto-classification.
- `recommendation_rules` - `category_id, metric, operator, threshold, severity, priority, recommendation_direction, explanation`, seeded per category (sugar/protein/fibre/salt/sat fat thresholds that differ by category).
- `recommendation_products` - canonical recommendation catalogue: barcode (unique), brand, name, category/subcategory FKs, country, availability, price fields, serving size, `slainte_score`, flat comparison columns (protein, sugar, fibre, saturated_fat, salt, calories, carbohydrates, ingredient_count, artificial_sweetener_count), `nutrition_profile`/`ingredient_profile` jsonb, `data_source`, `data_confidence`, `last_verified`.
- `recommendation_product_nutrition`, `recommendation_product_ingredients` - detailed per-product rows.
- `dietary_tags` + `recommendation_product_tags` - controlled tag vocabulary, assigned only when ingredient/allergen data supports it.
- `recommendation_product_retailers` - retailer, `irish_available`, `retailer_url`, `price_eur`, `last_price_checked`.
- `product_recommendations` - stored pairs with the component sub-scores, all deltas (`sugar_delta` ... `slainte_score_delta`), three reason slots, confidence, `recommendation_algorithm_version`, `rule_version`.
- `recommendation_reason_templates` - `reason_code, title, template, priority`.
- `recommendation_settings` - the ranking weights (30/25/20/10/5/5/5) and tunables as data, plus current algorithm version.

Admin role check via a `has_role`-style security definer helper kept out of the exposed schema. Indexes on every FK plus `barcode`, `category_id`, `subcategory_id`, `slainte_score`, `irish_available`, `retailer`.

### 2. Classification and import

- `src/services/recommend/classify.ts` - deterministic keyword classifier mapping a product's name/brand/category tags to a subcategory with a confidence value; unmatched products stay unclassified rather than being forced into a pool.
- `src/services/recommend/import.server.ts` - promotes existing real records (`nura_products`, `products`, `nura_irish_products`) into `recommendation_products`, computing the Sláinte Score through the existing `calculateFoodScore`. Missing fields stay null and the product is marked as needing verification. No placeholder numbers.

### 3. Engine

- `src/services/recommend/weaknesses.ts` - reads the scored product and its rules to list the specific failing metrics.
- `src/services/recommend/engine.ts` - candidate pool by subcategory, then filters (non-comparable, dietary incompatibility, low-confidence data, same-barcode), then scores each candidate on purpose match, weakness improvement, score improvement, ingredient improvement, dietary match, Irish availability, price similarity, using weights read from `recommendation_settings`. Ranks, returns top 3, drops candidates that are not meaningfully better. Same-brand products are neither boosted nor blocked; brand plays no part in ranking. Loop protection so A->B->A pairs don't dominate.
- `src/services/recommend/reasons.ts` - fills reason templates from real deltas only; any metric missing on either side produces no claim.

### 4. API and UI

- `src/services/recommend/recommend.functions.ts` - server function used by the product page.
- Public route `src/routes/api/public/recommendations.$barcode.ts` returning the documented JSON shape.
- `src/components/nura/recommendations.tsx` - the three cards plus the fallback message, rendered under the nutrient panel on `/product/$barcode`. Plain copy, no marketing language.

### 5. Admin and tests

- Small admin view for rules/settings/verification queue, gated by the admin role.
- Unit tests for classification, weakness detection, ranking, delta reasons, missing-data guardrails, and the no-recommendation fallback, covering the listed cases (protein bar, cereal, yoghurt, crisps, soft drink, protein powder, creatine, multivitamin).

## Explicitly out of scope

- No change to the Sláinte Score, its weights, caps or bands.
- No AI deciding what is better; an AI phrasing pass over stored deltas can be added later behind the same reason data.
- No invented nutrition, prices, retailers, barcodes or dietary claims.

## Notes

The catalogue starts small - only products already scanned or imported qualify - so early recommendations will often return the fallback. That is the intended behaviour, and coverage grows as products are ingested.

---

# Welcome email on sign-up

A welcome email needs a sender domain you own — this project has none configured yet, and there is no shared Lovable sender for app emails. So this part runs in two steps:

1. You complete the email domain setup (a short dialog plus DNS records at your registrar). Sign-up emails cannot send before this is verified.
2. Then: create a branded Sláinte welcome template (dark, minimal, matching the app) and send it once from the server immediately after a successful sign-up, keyed to the new user's id so retries don't send twice. Google sign-ups get the same email on first account creation.

Nothing about the existing auth flow changes — auto-confirm stays on, so the welcome email is the only email a new user receives.
