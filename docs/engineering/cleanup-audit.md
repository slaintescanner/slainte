# Repository cleanup audit — 8 December 2026

Scope: read-only preliminary audit of commit `d136d32ce581285480df7ee785885cf6f117190f` on the cleanup branch. Repository tree, package manifest, build/lint/format configuration, active UI and representative feature files, and selected archived components inspected. No dependency installation, build, lint or test suite executed. GitHub code search was incomplete in the preceding review and connector call limits prevented a complete file-content scan; **no file or package is certified unused**.

## Archive inventory

| Area | Tracked files | Bytes |
| --- | ---: | ---: |
| Old images and asset pointers | 22 | 9,900,030 |
| Retired code | 41 | 166,042 |
| Old catalogue audit | 1 | 2,371 |
| Archive README | 1 | 395 |
| Total | 65 | 10,068,838 |

The 41 retired source files have no same-path counterpart in src. No archived image has a byte-identical tracked counterpart or matching filename stem in src/public. That is not proof of no reference or of replacement: check imports, URLs, CSS and CDN pointer values. Preserve the catalogue audit as historical evidence; it is not the current catalogue state.

## Tooling boundaries

- `tsconfig.json` includes src TypeScript/TSX plus Vite and ESLint configs; archive is outside the normal include set (imports could still pull it in).
- `src/styles.css` explicitly uses Tailwind `source(none)` and `@source "../src"`; archive is outside that class-discovery scope.
- `package.json` runs `eslint .` and `prettier --write .`. ESLint's global ignores list only dist, .output and .vinxi; .prettierignore does not exclude archive. Retired code may therefore interfere with lint/format and dependency removal. Consider excluding archive from both tools in a separate small commit, preserving it as historical material.
- There were no tracked GitHub Actions workflow files at the audited commit. Do not assume automated validation exists.

## Dependencies

65 runtime and 20 development dependencies declared. Of 26 Radix packages, five have direct imports confirmed in active UI files: react-accordion, react-dropdown-menu, react-label, react-slider and react-slot (all under @radix-ui). Keep these.

The other 21 have matching archived UI component names and are candidates for a full reference check, not automatic uninstall:

- `@radix-ui/react-alert-dialog`
- `@radix-ui/react-aspect-ratio`
- `@radix-ui/react-avatar`
- `@radix-ui/react-checkbox`
- `@radix-ui/react-collapsible`
- `@radix-ui/react-context-menu`
- `@radix-ui/react-dialog`
- `@radix-ui/react-hover-card`
- `@radix-ui/react-menubar`
- `@radix-ui/react-navigation-menu`
- `@radix-ui/react-popover`
- `@radix-ui/react-progress`
- `@radix-ui/react-radio-group`
- `@radix-ui/react-scroll-area`
- `@radix-ui/react-select`
- `@radix-ui/react-separator`
- `@radix-ui/react-switch`
- `@radix-ui/react-tabs`
- `@radix-ui/react-toggle`
- `@radix-ui/react-toggle-group`
- `@radix-ui/react-tooltip`

Selected archive imports directly confirmed: react-day-picker (calendar), recharts (chart), cmdk (command), vaul (drawer), react-hook-form (form), input-otp, react-resizable-panels and @radix-ui/react-dialog. Check these across active source before removal; check @hookform/resolvers and date-fns as lower-confidence related candidates, not as confirmed archive-only packages.

Confirmed active imports in sampled files: react, @tanstack/react-router, @tanstack/react-query, @tanstack/react-start, lucide-react, class-variance-authority, embla-carousel-react, sonner, zod, @stripe/react-stripe-js, @zxing/browser, barcode-detector, tailwindcss and tw-animate-css. Retain build/config dependencies even if not imported by runtime source; Vite's Lovable config includes plugins indirectly. Preserve Supabase, Drizzle, payment, authentication, catalogue, analytics and email integrations.

## Reproducible checks on a checkout

Run from the cleanup branch in a safe local or Lovable development environment. The commands below do not delete files or print environment files.

```sh
# For each candidate, search tracked active source, scripts and configuration.
# Search both package name and subpaths. No match is only a static signal.
git grep -n -F '@radix-ui/react-dialog' -- src scripts public supabase drizzle '*.ts' '*.js' '*.json' ':!archive' ':!docs' ':!.lovable' ':!package.json' ':!bun.lock' ':!drizzle/migrations/meta'
git grep -n -F 'recharts' -- src scripts public supabase drizzle

# Archive path references; inspect results for runtime vs documentation.
git grep -n -F 'archive/' -- src scripts public supabase drizzle vite.config.ts tsconfig.json eslint.config.js

# Example old asset name; repeat for each archived image and pointer target.
git grep -n -F 'avoid-false-precision' -- src public scripts

# Example former source import; repeat with alias and relative paths.
git grep -n -F 'components/ui/dialog' -- src scripts
git grep -n -F './dialog' -- src scripts
```

Search CSS, JSON, asset pointer URLs, dynamic imports, generated routes, config and tool/plugin requirements separately; review indirect and peer dependencies. A package appearing only in archive or the lockfile is not necessarily safe to remove. A filename match may be a comment or unrelated variant.

## Proposed removal gates

1. Confirm baseline in a non-production environment: frozen-lockfile install, bun test, lint, build and smoke checks; record failures.
2. Exclude historical files from lint/format or remove them after reference checks. Do not rewrite published history.
3. For each archived image/code group, check references and delete only confirmed-unused files on this branch. Retain/move the historical audit.
4. Remove verified unused direct dependencies in small groups using Bun, updating package.json and bun.lock together; check peer and tooling dependencies.
5. After each group, run bun install --frozen-lockfile, bun test, bun run lint, bun run build, and relevant preview checks (scanner, auth, product page, history, swaps, membership and website). Never run production ingestion/migrations as a test.
6. Reconcile concurrent Lovable changes and review the pull request before merging.

## Explicit non-removal decisions

Keep Instagram/TikTok website footer and helper/tests unchanged; the accounts are documented under marketing. Keep all existing scoring tests, historical Lovable plans, environment files, migrations and runtime source paths until their own review. No files or packages were deleted during this audit.

## Follow-up — archive isolation

ESLint and Prettier exclusions have been committed on the cleanup branch. The historical catalogue report is preserved at `docs/history/reports/catalogue-quality-2026-10-16.json` with the original blob SHA; the legacy copy remains temporarily until reference checks are complete. No archive files or dependencies removed. Runtime validation remains outstanding.

## Repository-wide execution

The full tracked-source static scan and isolated baseline were executed in GitHub Actions. See [8 December 2026 results](cleanup-audit-results-2026-12-08.md). Static scan, locked install and build passed; unit tests and lint did not. No candidate meets the owner's A− removal threshold. The reusable audit script and branch-only workflow were added; no dependencies or archived files were removed.
