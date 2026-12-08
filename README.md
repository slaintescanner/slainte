<p align="center">
  <img src="public/favicon.png" width="120" alt="Sláinte logo"/>
</p>

<h1 align="center">Sláinte</h1>

<p align="center"><strong>Scan food, supplements, and cosmetics in Ireland.</strong></p>

<p align="center">
  A barcode scanner that gives products with sufficient information a clear, transparent score out of 100, with Irish brands recognised and better swaps suggested.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/TanStack%20Start-FF4154?style=for-the-badge" alt="TanStack Start"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind"/>
</p>

<p align="center"><a href="https://tryslainte.com">tryslainte.com</a></p>

---

## Features

- **Barcode scanner** with instant catalogue lookup and photo label capture for unknown products
- **Sláinte Score** for food, supplements and cosmetics, fully deterministic and published on the methodology page
- **Irish badge** for verified Irish brands and producers
- **Better Swaps** that favour suitable Irish alternatives
- **Scan history**, Deeper Insights and Sláinte+ membership
- **Journal** of nutrition articles with live scored examples

## Tech stack

| Layer | Tools |
| --- | --- |
| App | React 19, TanStack Start (file routing, server functions), Vite |
| UI | Tailwind CSS v4, Radix UI |
| Backend | Lovable Cloud (Postgres with row level security, auth, storage) |
| Payments | Stripe |
| Tests | bun test |

## Project structure

```text
src/
  routes/          every page (file based routing)
  components/      UI, shared Sláinte components in components/nura
  services/
    score/         the scoring engine (pure functions, heavily tested)
    products/      lookup, catalogue, Irish brand rules
    recommend/     Better Swaps engine
  lib/ utils/      server functions and helpers
  assets/          images (mostly CDN pointers)
supabase/          database migrations
scripts/           catalogue and swap maintenance scripts
docs/              engineering, methodology, database, product, marketing and history
mobile/            reserved workspace; no native build yet
archive/           unused files kept for reference, not part of the app
```

## Getting started

```sh
git clone <this-repository-url>
cd slainte
bun install
bun run dev
```

Run the tests:

```sh
bun test
```

## Working on the code

- `AGENTS.md` lists the architecture rules. Read it before changing scoring, swaps or membership.
- Scoring changes go in `src/services/score/` with a test beside them.
- Member only data must be checked on the server, not just hidden in the UI.

## Built with Lovable

Changes made in the [Lovable editor](https://lovable.dev/projects/9730cdf0-a79d-468f-b036-4e28fd4b99a6) commit to this repository, and pushes to `main` sync back.

## Repository organisation

| Area | Start here |
| --- | --- |
| Engineering and onboarding | [Engineering](docs/engineering/README.md) |
| Scoring and Better Swaps | [Methodology](docs/methodology/README.md) |
| Catalogue and data quality | [Database](docs/database/README.md) |
| Product status and journeys | [Product](docs/product/README.md) |
| Brand, socials and editorial | [Marketing](docs/marketing/README.md) |
| Historical development | [History](docs/history/README.md) |
| Mobile development | [Mobile handover](docs/engineering/mobile-handover.md) |

See the [full documentation index](docs/README.md), [roadmap](roadmap.md), [changelog](CHANGELOG.md) and [agent rules](AGENTS.md). The [environment example](.env.example) is a partial reference, not a complete configuration. Existing runtime paths are intentionally preserved.
