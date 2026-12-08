# Architecture

| Path | Responsibility |
| --- | --- |
| `src/routes/` | TanStack Start file-based routes and server endpoints |
| `src/components/nura/` | Existing shared product and website components; legacy internal name |
| `src/components/ui/` | Shared UI primitives |
| `src/features/scanner/` | Scanner interface, hook, components and runtime-specific implementations |
| `src/services/score/` | Deterministic category scoring and regression tests |
| `src/services/products/` | Catalogue lookup, normalisation, classification and data provenance |
| `src/services/recommend/` | Better Swaps logic and server access |
| `src/utils/`, `src/lib/` | Server functions and shared helpers |
| `src/integrations/` | Supabase and Lovable connectors |
| `src/assets/`, `public/` | Runtime and public assets |
| `supabase/`, `drizzle/` | Database configuration and migration history |
| `scripts/` | Catalogue audit, ingestion and swap maintenance |

The scanner UI uses the BarcodeScanner interface. The factory in `src/features/scanner/services/scanner.ts` chooses between browser and native implementations. The current native implementation is inert and explicitly identifies Capacitor ML Kit as a placeholder, not a delivered integration.

TanStack Start provides server-side rendering and server functions; a mobile package cannot be assumed to run the complete web application as static files. Preserve server-side trust boundaries and share domain logic or an authoritative scoring API rather than duplicate it.

See [route conventions](../../src/routes/README.md). Do not edit the generated route tree manually.
