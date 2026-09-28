<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Sláinte+ features live under src/routes/_authenticated/plus.*, wrapped in MembersOnly (display gate); member-only data server functions must also check has_active_subscription server-side, because the UI gate alone does not protect data.
- Swap engine: pure logic in src/services/recommend/engine.ts, DB access in swaps.server.ts, RPC in src/utils/swaps.functions.ts; profiles precomputed into recommendation_products by `bun scripts/backfill-recommendations.ts` (re-run after catalogue growth) — keeps swaps fast and scored by the same code as product pages.
