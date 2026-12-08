# Roadmap

The single forward-looking delivery plan for Sláinte. [Product strategy and North Star](docs/product/product-strategy.md) explain why; the roadmap explains what must be delivered. [Current feature status](docs/product/current-features.md) describes the existing implementation. Dates and owners remain open until agreed; order below is a proposed dependency sequence, not a release commitment.

## 1. Foundations — reliability and developer handover

- [ ] Investigate the three baseline test failures and resolve them against verified labels and scoring rules; address lint findings incrementally.
- [ ] Complete environment, credential, database access and privacy review before developer onboarding; establish staging and safe test fixtures.
- [ ] Agree shared web/mobile architecture, release ownership and Lovable-compatible development workflow.
- [ ] Establish repeatable CI, regression tests, monitoring and rollback; retain the A− minimum safe-removal confidence standard in AGENTS.md.

**Done when:** baseline checks pass, development can proceed without production credentials, and the agreed architecture and release process are documented.

[Engineering](docs/engineering/README.md) · [Audit results](docs/engineering/cleanup-audit-results-2026-12-08.md) · [Mobile handover](docs/engineering/mobile-handover.md)

## 2. Catalogue — three million scored products

**Owner target: 3,000,000 distinct eligible products with valid scores.** Target 100% scoring coverage within the delivered three-million-product catalogue; keep incomplete or unsupported records in a separate unresolved queue. Never invent ingredients, nutrition, identity or origin to hit a target.

| Milestone | Target scored products | Status |
| --- | ---: | --- |
| 1 | 250,000 | Planned |
| 2 | 500,000 | Planned |
| 3 | 1,000,000 | Planned |
| 4 | 2,000,000 | Planned |
| 5 | 3,000,000 | Planned |

- [ ] Establish a reproducible current baseline: distinct eligible records, scorable count, scoring coverage, verified-label coverage and unresolved records by category.
- [ ] Expand Irish producers and retailer coverage first; extend UK coverage next. Food Academy imports awaiting verified consumer-pack barcodes or conflicting-label clarification remain on hold; see [historical reconciliation](docs/history/development-logs/food-academy-follow-up-2026-12-08.md).
- [ ] Develop repeat-safe ingestion, barcode/variant deduplication, source provenance, conflict resolution and automated label-quality checks.
- [ ] Build supplier submission and correction workflows; preserve verified labels against external refresh and check data-use permissions.
- [ ] Benchmark lookup, search, scoring, storage and recommendation performance as catalogue milestones grow.

**Done when:** count is independently reproducible, each counted record meets the current category scoring gate and has a valid versioned score, and duplicates/incomplete records are not counted. Scoring coverage and independently verified label coverage remain separate measures.

[Database guidance](docs/database/README.md) · [Data quality](docs/database/data-quality.md)

## 3. Scoring — accuracy, transparency and versioning

- [ ] Refine food, supplement and cosmetic methodologies separately using existing rules, evidence and representative label fixtures.
- [ ] Expand ingredient/additive coverage and category-specific safeguards; document confidence, unknown data, exclusions and limitations.
- [ ] Establish versioned scoring rules, change rationale, owner approval and expert review where appropriate.
- [ ] Build controlled catalogue rescoring with before/after distributions, anomaly detection, rollback and regression comparisons.
- [ ] Keep product pages, scan history, insights, swaps, editorial examples and mobile aligned to one authoritative scoring implementation.

**Done when:** each methodology version has reproducible tests, documented rationale and evidence, no unjustified changes in scores, and a validated migration/rescoring approach.

[Methodology](docs/methodology/README.md) · [Guardrails](docs/methodology/scoring-guardrails.md)

## 4. Mobile — production-ready iOS and Android

- [ ] Validate native camera integration and barcode scanning, permission handling, search, unknown-label capture and poor-connectivity behaviour.
- [ ] Reuse authoritative catalogue, score, identity, history and entitlements; avoid separate scoring logic.
- [ ] Deliver accessible product screens, account lifecycle, scan history and consistent cross-platform experience.
- [ ] Establish signing, testing, performance checks, privacy disclosures, store submissions and release/rollback procedures.
- [ ] Agree which web changes can flow through Lovable and which require mobile builds or store reviews.

**Done when:** agreed journeys pass real-device testing on iOS and Android, security and accessibility checks are satisfied, and owner-controlled release and maintenance are documented.

[Mobile handover](docs/engineering/mobile-handover.md) · [User journeys](docs/product/user-journeys.md)

## 5. Sláinte+ — four outstanding premium deliverables

None of the four premium features is accepted as launch-ready by the owner. Better Swaps and Deeper Insights have existing code to audit and reuse; Offline Scanning and AI Shopping Assistance have placeholders. Do not build replacements without reviewing the existing implementation.

- [ ] **Better Swaps:** finish and validate relevant, higher-scoring alternatives, dietary filters, measured reasons and appropriate Irish prioritisation; retailer availability only where supported.
- [ ] **Deeper Insights:** finish and validate score distributions, ingredient patterns, scan trends and meaningful comparisons, distinguishing scans from purchases or consumption.
- [ ] **Offline Scanning:** agree offline catalogue scope, device storage budget, scoring version, freshness indicators and secure sync/conflict handling; test offline, reconnect and incomplete-data flows.
- [ ] **AI Shopping Assistance:** deliver grounded product guidance, preferences, shopping lists and meal-planning support; validate accuracy, uncertainty, privacy controls, refusal boundaries and operating costs.
- [ ] Complete membership lifecycle, entitlements, payments, restore/recovery flows and cross-platform synchronisation; agree mobile purchasing requirements separately.

**Done when:** each feature has owner-approved acceptance criteria, validated server-side entitlement checks, relevant device/end-to-end tests, accurate product messaging and a supportable release process. Existing readiness flags do not replace acceptance.

[Sláinte+](docs/product/slainte-plus.md) · [Recommendation engine](docs/methodology/recommendation-engine.md)

## 6. Personalisation and repeat usage

- [ ] Define consent-based dietary preferences, ingredient avoidance, favourites and shopping lists as shared foundations for Plus.
- [ ] Implement declared-label allergen information with clear uncertainty and no safety guarantees; do not infer personal medical needs or consumption from scans.
- [ ] Instrument scored scans, repeat scanning and retention; agree the proposed returning-scanner metric and measure feature value before expanding scope.

**Done when:** preferences are user-controlled and portable across platforms, analytics are privacy-reviewed, and returning usage can be measured consistently.

[North Star and metrics](docs/product/product-strategy.md) · [Analytics](docs/marketing/analytics.md)

## 7. Scale and commercial extensions

- [ ] Validate database, search, storage, cache and recommendation throughput at catalogue milestones; add backup/restore drills and cost/performance monitoring.
- [ ] Assess manufacturer verification and retailer-specific product availability, prioritising reliable sources and useful consumer coverage.
- [ ] Explore retailer dashboards, product comparison APIs and B2B catalogue licensing after feasibility, data rights and customer demand are established.

**Done when:** infrastructure is benchmarked against agreed workload targets, commercial extensions have validated requirements, and commercial relationships cannot influence scores.

## Working rules

- Keep this roadmap as the canonical delivery checklist; domain documents explain implementation, not separate copies of the backlog.
- Reuse existing code before introducing new dependencies; apply the A− removal gate and small reversible changes.
- Treat priorities as ongoing and status as evidence-based; update completed work only after validation.
- Keep old completed work in [history](docs/history/README.md), not in the forward roadmap.
