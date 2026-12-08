# Production code and technical documentation

Sláinte is an Irish-first product intelligence platform for food, supplements and cosmetics. Its catalogue grows continuously. Keep existing product behaviour and label provenance intact during mobile development.

## Code map

| Path | Responsibility |
| --- | --- |
| `src/routes/` | TanStack Start file-based routes and server endpoints |
| `src/components/nura/` | Existing shared product and website components (legacy internal name) |
| `src/components/ui/` | Shared UI primitives |
| `src/services/score/` | Deterministic scoring and related tests |
| `src/services/products/` | Product lookup, source mapping, category and Irish-origin rules |
| `src/services/recommend/` | Better Swaps logic |
| `src/utils/`, `src/lib/` | Server functions and shared helpers, including editorial modules |
| `src/integrations/` | Lovable and Supabase integration |
| `supabase/`, `drizzle/` | Database configuration/schema and migrations; do not reorder or replay blindly |
| `scripts/` | Catalogue audit, ingestion and recommendation maintenance |

## Development

Follow the [root README](../../README.md), [AGENTS.md](../../AGENTS.md), and [route conventions](../../src/routes/README.md). React 19, TypeScript, TanStack Start, Vite, Tailwind v4, Bun, Lovable Cloud/Supabase, Drizzle, Stripe and PostHog are present in the existing project. Use `bun install`, `bun run dev`, `bun test`, `bun run lint` and `bun run build` as applicable. These commands have not been executed during this documentation reorganisation.

Do not rewrite published Git history. Keep server secrets outside client bundles; audit committed environment configuration before changing it. Never run catalogue writes or migrations against production merely to test locally. Keep member-only data protected on the server. Preserve the existing score engine rather than inventing a second implementation for mobile.

## Reference material

- [Additives master](../additives-master.md): existing source reference.
- [AGENTS.md](../../AGENTS.md): detailed implementation and regression rules; remains at repository root for tooling.
- [Mobile handover](mobile-handover.md): proposed scope and open decisions.
