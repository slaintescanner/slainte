<p align="center">
  <img src="public/favicon.png" width="100" alt="Sláinte logo" />
</p>

<h1 align="center">Sláinte</h1>

<p align="center"><strong>Know what's inside the products you buy.</strong></p>

<p align="center">
  <a href="https://tryslainte.com/">Website</a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="docs/engineering/mobile-handover.md">Mobile handover</a> ·
  <a href="roadmap.md">Roadmap</a> ·
  <a href="docs/product/product-strategy.md">Product strategy</a>
</p>

<p align="center">
  <img src="src/assets/steps/potato-magnify.webp" width="120" alt="Sláinte potato mascot with a magnifying glass" />
  <img src="src/assets/steps/carrot-score.webp" width="120" alt="Sláinte carrot score mascot" />
  <img src="src/assets/steps/milk-carton.webp" width="120" alt="Sláinte milk carton mascot" />
</p>

## Overview

Sláinte is an Irish-first product intelligence platform for food, supplements and cosmetics. It makes product labels easier to understand through barcode lookup, transparent scoring, ingredient explanations and better-scoring alternatives, while recognising verified Irish producers.

The existing web application is the foundation for a production-ready iOS and Android experience. The goal is to share catalogue, scoring, accounts and membership infrastructure while preserving the founder's ability to develop independently through Lovable.

## How it works

| Scan | Understand | Discover better options |
| :---: | :---: | :---: |
| <img src="src/assets/steps/potato-magnify.webp" width="88" alt="Product discovery" /> | <img src="src/assets/steps/carrot-score.webp" width="88" alt="Product scoring" /> | <img src="src/assets/premium/swaps-apple.webp" width="88" alt="Better Swaps" /> |
| Look up a product or capture an unknown label. | See its score and ingredient information when data is sufficient. | Find suitable higher-scoring alternatives. |

[Scoring methodology](docs/methodology/README.md) · [Product journeys](docs/product/user-journeys.md)

## Mobile web reference

[Mobile web screenshot index](docs/product/screenshots/mobile-web/README.md) · [Full user journeys](docs/product/user-journeys.md)

Current mobile web experience (8 December 2026), not a native application.

| Dashboard | Scanner | Product score | Better Swaps |
| :---: | :---: | :---: | :---: |
| <img src="docs/product/screenshots/mobile-web/02-user-dashboard.jpeg" width="175" alt="Dashboard and recent scans" /> | <img src="docs/product/screenshots/mobile-web/04-barcode-scanner.jpeg" width="175" alt="Active barcode scanner" /> | <img src="docs/product/screenshots/mobile-web/05-product-score.jpeg" width="175" alt="Product score" /> | <img src="docs/product/screenshots/mobile-web/08-better-swaps.jpeg" width="175" alt="Better Swaps" /> |

### Product breakdown

| Macronutrients & ingredient summary | The Good Stuff | Watch Outs & Additives | Score reasoning & methodology link |
| :---: | :---: | :---: | :---: |
| <img src="docs/product/screenshots/mobile-web/11-macronutrients-and-ingredient-summary.jpeg" width="175" alt="Macronutrients & ingredient summary" /> | <img src="docs/product/screenshots/mobile-web/12-the-good-stuff.jpeg" width="175" alt="The Good Stuff" /> | <img src="docs/product/screenshots/mobile-web/13-watch-outs-and-additives.jpeg" width="175" alt="Watch Outs & Additives" /> | <img src="docs/product/screenshots/mobile-web/14-score-reasoning-and-methodology-link.jpeg" width="175" alt="Score reasoning & methodology link" /> |

## Live scoring methodologies

| [Food & Drink](https://tryslainte.com/methodology?category=food) | [Personal Care & Household](https://tryslainte.com/methodology?category=cosmetics) | [Supplements](https://tryslainte.com/methodology?category=supplements) |
| :---: | :---: | :---: |
| <a href="https://tryslainte.com/methodology?category=food"><img src="docs/product/screenshots/mobile-web/15-food-and-drink-methodology.jpeg" width="230" alt="Food & Drink" /></a> | <a href="https://tryslainte.com/methodology?category=cosmetics"><img src="docs/product/screenshots/mobile-web/16-personal-care-and-household-methodology.jpeg" width="230" alt="Personal Care & Household" /></a> | <a href="https://tryslainte.com/methodology?category=supplements"><img src="docs/product/screenshots/mobile-web/17-supplement-methodology.jpeg" width="230" alt="Supplements" /></a> |

[Technical scoring documentation](docs/methodology/README.md) · [Mobile web reference](docs/product/screenshots/mobile-web/README.md)

## Product status

| Existing web functionality | Planned / to be agreed |
| --- | --- |
| Barcode lookup and photo label capture | Native mobile scanner (placeholder exists) |
| Deterministic food, supplement and cosmetic scoring | iOS and Android architecture and releases |
| Irish product identification | Offline scanning |
| Product pages, dashboard and scan history | AI shopping assistance |
| Better Swaps and Deeper Insights code (not accepted for launch) | Complete and validate all four premium features |
| Membership, web checkout and Journal | Shared mobile/web editing workflow |

All four premium deliverables remain outstanding for owner acceptance. The catalogue target is three million validly scored products; see the [roadmap](roadmap.md) for milestones and acceptance criteria. This inventory describes repository functionality, not a guarantee of live end-to-end availability. See [current features](docs/product/current-features.md) and [Sláinte+](docs/product/slainte-plus.md).

## Technology

| Layer | Stack |
| --- | --- |
| Application | React 19, TypeScript, TanStack Start |
| UI and build | Tailwind CSS 4, Radix UI, Vite, Nitro |
| Backend | Lovable Cloud / Supabase (Postgres, authentication, storage) |
| Database tooling | Supabase and Drizzle migrations |
| Scanning | Barcode Detector API, ZXing, shared scanner interface |
| Payments | Stripe |
| Analytics | PostHog |
| Package manager and tests | Bun |
| Validation | GitHub Actions on the cleanup branch |
| Mobile | Architecture not yet selected; native scanner interface and Capacitor placeholder exist |

## Repository map

```text
slainte/
├── src/
│   ├── routes/           Web pages and server endpoints
│   ├── components/       Shared product UI and UI primitives
│   ├── features/         Scanner and runtime-specific adapters
│   ├── services/
│   │   ├── score/        Shared deterministic scoring
│   │   ├── products/     Catalogue, sources and verification
│   │   └── recommend/    Better Swaps
│   ├── integrations/     Backend and Lovable connectors
│   ├── hooks/            Reusable application hooks
│   ├── lib/              Shared application helpers
│   ├── utils/            Server functions and utilities
│   └── assets/           Runtime imagery
├── mobile/               Reserved workspace; no native build yet
├── docs/                 Engineering, methodology, data and product guides
├── supabase/             Backend configuration and migrations
├── drizzle/              Database tooling and migration history
├── scripts/              Catalogue maintenance and repository audits
├── public/               Public assets
├── archive/              Historical material pending safe removal
├── .github/              Repository audit workflow
├── .lovable/             Lovable-managed development files
├── AGENTS.md             Development rules and invariants
├── CHANGELOG.md          Completed repository improvements
├── roadmap.md            Forward priorities
└── Configuration files
```

Shared product components currently live in `src/components/nura/` (a legacy internal name). Runtime paths, migration history and required root configuration are intentionally preserved.

## Getting started

Read [AGENTS.md](AGENTS.md) before making changes. Use an authorised GitHub account, a development branch and approved non-production environment settings.

```sh
git clone https://github.com/slaintescanner/slainte.git
cd slainte
bun install --frozen-lockfile
bun run dev
```

Bun 1.3.5 was used for the documented audit baseline. See [development setup](docs/engineering/development-setup.md) for environment requirements. [.env.example](.env.example) is a placeholder-only, partial reference, not a complete runtime configuration.

Do not use production service credentials for local testing, commit secrets or run database migrations, ingestion or backfills without approval. See [security and access](docs/engineering/security.md).

## Validation

```sh
bun test
bun run lint
bun run build
node scripts/audit-repository.mjs
```

The [8 December 2026 audit baseline](docs/engineering/cleanup-audit-results-2026-12-08.md) recorded a successful locked installation and production build, 253 passing and 3 failing unit tests, and outstanding lint failures. Native-device and end-to-end validation remain outstanding. These results apply to the audited commit; rerun checks against the branch being developed.

No file or package should be removed unless reference, dependency and regression checks establish at least A− confidence in safe removal. Investigate existing failures rather than weakening checks.

## Documentation

| Area | Start here |
| --- | --- |
| Architecture, setup, testing and releases | [Engineering](docs/engineering/README.md) |
| Mobile development | [Mobile handover](docs/engineering/mobile-handover.md) |
| Scoring and Better Swaps | [Methodology](docs/methodology/README.md) |
| Catalogue, verification and data quality | [Database](docs/database/README.md) |
| Product features and user journeys | [Product](docs/product/README.md) |
| Brand, social accounts and editorial | [Marketing](docs/marketing/README.md) |
| Development history and decisions | [History](docs/history/README.md) |

## Working together

- Preserve one authoritative scoring engine and verified label provenance.
- Enforce membership and authentication on the server, not just in the UI.
- Keep changes small, reversible and covered by relevant tests.
- The [Lovable project](https://lovable.dev/projects/9730cdf0-a79d-468f-b036-4e28fd4b99a6) syncs with main. Develop on separate branches, reconcile concurrent changes and never rewrite published history.
- Record decisions in the relevant documentation and update the [roadmap](roadmap.md) and [changelog](CHANGELOG.md).

<p align="center">
  <img src="src/assets/slainte-apple-mark.webp" width="44" alt="Sláinte apple mark" />
</p>

<p align="center"><a href="https://tryslainte.com/">tryslainte.com</a></p>
