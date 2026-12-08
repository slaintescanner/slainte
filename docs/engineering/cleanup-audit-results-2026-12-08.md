# Repository-wide audit results — 8 December 2026

Audited commit: `5b81caba6653ec9d78e1735c3d3391bfcbc78a2d`. Evidence: [GitHub Actions run 48065192713](https://github.com/slaintescanner/slainte/actions/runs/48065192713), [static job](https://github.com/slaintescanner/slainte/actions/runs/48065192713/job/147473289751), [baseline job](https://github.com/slaintescanner/slainte/actions/runs/48065192713/job/147473290271).

## Outcome

No removal approved. The A− minimum applies to confidence in safe removal, not code quality or file age. The read-only scanner inventoried 840 tracked files, scanned 484 active text files, excluded 121 binary assets from text analysis, parsed the Bun lockfile and classified all 85 declared dependencies and 65 archived files. Historical documentation, environment files and audit tooling are excluded from active reference scanning. Dynamic references or indirect tool requirements may escape static matching.

| Check | Result |
| --- | --- |
| Static scan | Pass |
| Locked Bun install (1.3.5, ignore lifecycle scripts) | Pass |
| Unit tests | Fail: 253 passed, 3 failed across 59 files |
| ESLint | Fail: 7,519 errors, 15 warnings |
| Production build | Pass |
| Device and end-to-end smoke tests | Not run |
| Candidate-removal validation | Not run: baseline is not green |
| A− removal approvals | 0 |

Tests, lint and build ran in an isolated runner without inherited secrets or network access, with tracked environment configuration removed only from the disposable checkout. No deployment, database migration or production data write was performed.

## Test failures

| Test file | Expected | Observed |
| --- | --- | --- |
| src/lib/day-score-examples.test.ts | Lindahls Kvarg Vanilla: 60 | 49 |
| src/lib/maltodextrin-example.test.ts | Missing salt: ineligible (false) | Eligible (true) |
| src/lib/journal-next-scores.test.ts | Rice cake scores [75, 24] | [82, 64] |

These are baseline failures, not effects of removal: the audit commit adds only the audit script and workflow. Investigate verified labels, current scoring rules and editorial fixtures before changing expectations. The missing-salt case warrants specific review of `usesZeroSaltDefault` and the minimum-data gate. Do not change scoring or assertions merely to make CI green.

Lint breakdown: 7,507 Prettier errors; 12 explicit-any errors; 14 fast-refresh warnings; one exhaustive-dependencies warning. Do not globally disable lint rules or format the entire repo without a reviewed plan. The build completed successfully; build success alone does not establish runtime correctness.

## Dependency inventory

KEEP = directly referenced or protected by tooling/role. B = no static references or incoming lockfile relationships found, but removal unvalidated. C = dependency relationship or unresolved risk. B/C are not removal approvals.

| Grade | Group | Package | Active reference files | Lockfile consumers |
| --- | --- | --- | ---: | ---: |
| B | runtime | `@hookform/resolvers` | 0 | 0 |
| KEEP | runtime | `@lovable.dev/cloud-auth-js` | 1 | 0 |
| KEEP | runtime | `@lovable.dev/email-js` | 3 | 0 |
| KEEP | runtime | `@lovable.dev/mcp-js` | 1 | 0 |
| KEEP | runtime | `@lovable.dev/webhooks-js` | 1 | 1 |
| KEEP | runtime | `@radix-ui/react-accordion` | 1 | 0 |
| B | runtime | `@radix-ui/react-alert-dialog` | 0 | 0 |
| B | runtime | `@radix-ui/react-aspect-ratio` | 0 | 0 |
| B | runtime | `@radix-ui/react-avatar` | 0 | 0 |
| B | runtime | `@radix-ui/react-checkbox` | 0 | 0 |
| C | runtime | `@radix-ui/react-collapsible` | 0 | 1 |
| B | runtime | `@radix-ui/react-context-menu` | 0 | 0 |
| C | runtime | `@radix-ui/react-dialog` | 0 | 3 |
| KEEP | runtime | `@radix-ui/react-dropdown-menu` | 1 | 0 |
| B | runtime | `@radix-ui/react-hover-card` | 0 | 0 |
| KEEP | runtime | `@radix-ui/react-label` | 1 | 0 |
| B | runtime | `@radix-ui/react-menubar` | 0 | 0 |
| B | runtime | `@radix-ui/react-navigation-menu` | 0 | 0 |
| B | runtime | `@radix-ui/react-popover` | 0 | 0 |
| B | runtime | `@radix-ui/react-progress` | 0 | 0 |
| B | runtime | `@radix-ui/react-radio-group` | 0 | 0 |
| B | runtime | `@radix-ui/react-scroll-area` | 0 | 0 |
| B | runtime | `@radix-ui/react-select` | 0 | 0 |
| B | runtime | `@radix-ui/react-separator` | 0 | 0 |
| KEEP | runtime | `@radix-ui/react-slider` | 1 | 0 |
| KEEP | runtime | `@radix-ui/react-slot` | 1 | 7 |
| B | runtime | `@radix-ui/react-switch` | 0 | 0 |
| B | runtime | `@radix-ui/react-tabs` | 0 | 0 |
| C | runtime | `@radix-ui/react-toggle` | 0 | 1 |
| B | runtime | `@radix-ui/react-toggle-group` | 0 | 0 |
| B | runtime | `@radix-ui/react-tooltip` | 0 | 0 |
| KEEP | runtime | `@react-email/components` | 8 | 0 |
| KEEP | runtime | `@react-email/render` | 3 | 2 |
| KEEP | runtime | `@stripe/react-stripe-js` | 1 | 0 |
| KEEP | runtime | `@stripe/stripe-js` | 1 | 1 |
| KEEP | runtime | `@supabase/supabase-js` | 8 | 0 |
| KEEP | runtime | `@tailwindcss/vite` | 0 | 1 |
| KEEP | runtime | `@tanstack/react-query` | 13 | 0 |
| KEEP | runtime | `@tanstack/react-router` | 121 | 5 |
| KEEP | runtime | `@tanstack/react-start` | 24 | 1 |
| KEEP | runtime | `@tanstack/router-plugin` | 0 | 1 |
| KEEP | runtime | `@zxing/browser` | 1 | 0 |
| KEEP | runtime | `barcode-detector` | 1 | 0 |
| KEEP | runtime | `class-variance-authority` | 2 | 0 |
| KEEP | runtime | `clsx` | 1 | 2 |
| B | runtime | `cmdk` | 0 | 0 |
| C | runtime | `date-fns` | 0 | 1 |
| KEEP | runtime | `embla-carousel-react` | 1 | 0 |
| B | runtime | `input-otp` | 0 | 0 |
| KEEP | runtime | `lucide-react` | 50 | 0 |
| KEEP | runtime | `posthog-js` | 1 | 0 |
| KEEP | runtime | `react` | 66 | 102 |
| B | runtime | `react-day-picker` | 0 | 0 |
| KEEP | runtime | `react-dom` | 0 | 55 |
| C | runtime | `react-hook-form` | 0 | 1 |
| B | runtime | `react-resizable-panels` | 0 | 0 |
| B | runtime | `recharts` | 0 | 0 |
| KEEP | runtime | `sonner` | 4 | 0 |
| KEEP | runtime | `stripe` | 3 | 0 |
| KEEP | runtime | `tailwind-merge` | 1 | 0 |
| KEEP | runtime | `tailwindcss` | 2 | 3 |
| KEEP | runtime | `tw-animate-css` | 1 | 0 |
| B | runtime | `vaul` | 0 | 0 |
| KEEP | runtime | `vite-tsconfig-paths` | 0 | 1 |
| KEEP | runtime | `zod` | 9 | 7 |
| KEEP | dev | `@eslint/js` | 1 | 1 |
| KEEP | dev | `@lovable.dev/vite-tanstack-config` | 2 | 0 |
| KEEP | dev | `@types/node` | 0 | 2 |
| KEEP | dev | `@types/react` | 0 | 57 |
| KEEP | dev | `@types/react-dom` | 0 | 36 |
| KEEP | dev | `@vitejs/plugin-react` | 0 | 1 |
| KEEP | dev | `drizzle-kit` | 1 | 0 |
| KEEP | dev | `drizzle-orm` | 0 | 1 |
| KEEP | dev | `eslint` | 0 | 10 |
| KEEP | dev | `eslint-config-prettier` | 0 | 1 |
| KEEP | dev | `eslint-plugin-prettier` | 1 | 0 |
| KEEP | dev | `eslint-plugin-react-hooks` | 1 | 0 |
| KEEP | dev | `eslint-plugin-react-refresh` | 1 | 0 |
| KEEP | dev | `globals` | 1 | 1 |
| KEEP | dev | `nitro` | 1 | 1 |
| KEEP | dev | `postgres` | 0 | 1 |
| KEEP | dev | `prettier` | 0 | 4 |
| KEEP | dev | `typescript` | 0 | 10 |
| KEEP | dev | `typescript-eslint` | 1 | 0 |
| KEEP | dev | `vite` | 2 | 12 |

Totals: 55 KEEP, 25 B, 5 C.

## Archived file inventory

| Grade | Path |
| --- | --- |
| KEEP | `archive/README.md |` |
| B | `archive/old-images/ecover.png |` |
| B | `archive/old-images/fairy.png |` |
| B | `archive/old-images/garnier.png |` |
| B | `archive/old-images/kinetica-chocolate.webp.asset.json |` |
| B | `archive/old-images/kinetica-creatine.jpg.asset.json |` |
| B | `archive/old-images/kinetica-milkshake.png.asset.json |` |
| B | `archive/old-images/kinetica-oatgain.jpg.asset.json |` |
| B | `archive/old-images/mms-peanut.jpg.asset.json |` |
| B | `archive/old-images/nura-logo.png.asset.json |` |
| B | `archive/old-images/oreo-original.jpg.asset.json |` |
| B | `archive/old-images/prince-biscuits.jpg.asset.json |` |
| B | `archive/old-images/principles/avoid-false-precision.png |` |
| B | `archive/old-images/principles/compare-products.png |` |
| B | `archive/old-images/principles/explain-result.png |` |
| B | `archive/old-images/principles/multiple-factors.png |` |
| B | `archive/old-images/principles/product-info.png |` |
| B | `archive/old-images/principles/publish-weighting.png |` |
| B | `archive/old-images/slainte-og-card.png.asset.json |` |
| B | `archive/old-images/slainte-social-preview.png.asset.json |` |
| B | `archive/old-images/steps/scan-apple.png |` |
| B | `archive/old-images/steps/score-apple.png |` |
| B | `archive/old-images/steps/understand-apple.png |` |
| KEEP | `archive/old-reports/catalogue-quality-2026-10-16.json |` |
| B | `archive/unused-code/components/nura/additive-breakdown.tsx |` |
| B | `archive/unused-code/components/nura/ingredient-breakdown.tsx |` |
| B | `archive/unused-code/components/nura/product-data-panel.tsx |` |
| B | `archive/unused-code/components/ui/alert-dialog.tsx |` |
| B | `archive/unused-code/components/ui/alert.tsx |` |
| B | `archive/unused-code/components/ui/aspect-ratio.tsx |` |
| B | `archive/unused-code/components/ui/avatar.tsx |` |
| B | `archive/unused-code/components/ui/badge.tsx |` |
| B | `archive/unused-code/components/ui/breadcrumb.tsx |` |
| B | `archive/unused-code/components/ui/calendar.tsx |` |
| B | `archive/unused-code/components/ui/card.tsx |` |
| B | `archive/unused-code/components/ui/chart.tsx |` |
| B | `archive/unused-code/components/ui/checkbox.tsx |` |
| B | `archive/unused-code/components/ui/collapsible.tsx |` |
| B | `archive/unused-code/components/ui/command.tsx |` |
| B | `archive/unused-code/components/ui/context-menu.tsx |` |
| B | `archive/unused-code/components/ui/dialog.tsx |` |
| B | `archive/unused-code/components/ui/drawer.tsx |` |
| B | `archive/unused-code/components/ui/form.tsx |` |
| B | `archive/unused-code/components/ui/hover-card.tsx |` |
| B | `archive/unused-code/components/ui/input-otp.tsx |` |
| B | `archive/unused-code/components/ui/menubar.tsx |` |
| B | `archive/unused-code/components/ui/navigation-menu.tsx |` |
| B | `archive/unused-code/components/ui/pagination.tsx |` |
| B | `archive/unused-code/components/ui/popover.tsx |` |
| B | `archive/unused-code/components/ui/progress.tsx |` |
| B | `archive/unused-code/components/ui/radio-group.tsx |` |
| B | `archive/unused-code/components/ui/resizable.tsx |` |
| B | `archive/unused-code/components/ui/scroll-area.tsx |` |
| B | `archive/unused-code/components/ui/select.tsx |` |
| B | `archive/unused-code/components/ui/separator.tsx |` |
| B | `archive/unused-code/components/ui/sheet.tsx |` |
| B | `archive/unused-code/components/ui/sidebar.tsx |` |
| B | `archive/unused-code/components/ui/switch.tsx |` |
| B | `archive/unused-code/components/ui/table.tsx |` |
| B | `archive/unused-code/components/ui/tabs.tsx |` |
| B | `archive/unused-code/components/ui/toggle-group.tsx |` |
| B | `archive/unused-code/components/ui/toggle.tsx |` |
| B | `archive/unused-code/components/ui/tooltip.tsx |` |
| B | `archive/unused-code/hooks/use-mobile.tsx |` |
| B | `archive/unused-code/services/score/ingredientList.ts |` |

Totals: 2 KEEP, 63 B. None of the 63 candidates had an active text reference detected by this scanner. Binary contents, external consumers, CDN references not represented in tracked text and Lovable-managed requirements remain outside definitive verification.

## Next steps

Resolve baseline failures, then verify each candidate or coherent dependency group in isolation. Keep existing files and lockfile until successful post-removal build, tests, lint and relevant smoke checks establish at least A− confidence. Review changes and reconcile Lovable before merging. See [cleanup audit](cleanup-audit.md) and root AGENTS.md.
