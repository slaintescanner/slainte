# Development setup

The repository uses Bun and includes `bun.lock`. From an authorised clone:

```sh
bun install
bun run dev
bun test
bun run lint
bun run build
```

See `package.json` for current scripts and dependencies. These commands are existing project conventions, not a claim that a fresh clone has been tested. Obtain the correct non-production environment settings from the owner. The [environment example](../../.env.example) is a partial, placeholder-only reference; Lovable-managed integrations may need additional configuration.

Do not run ingestion scripts, migrations, backfills or payment tests against production without an approved plan. If local data or service credentials are missing, report that rather than silently pointing at production.
