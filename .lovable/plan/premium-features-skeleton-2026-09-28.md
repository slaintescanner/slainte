# Premium features skeleton

Give each Sláinte+ feature from the membership page its own members-only page. Members see the feature's layout; everyone else sees a friendly locked screen. Nothing is faked: where a feature isn't built yet, the page says "Coming soon" instead of showing made-up data.

## What gets built

1. **Members area** at /plus, reachable from the dashboard and the signed-in menu. It shows the three feature tiles (Offline Scanning, AI Shopping Assistance, Deeper Insights) and your membership status (yearly or lifetime, renewal date).
2. **Locked state**: signed-in non-members see the feature names and a "Become a member" button to /premium. Signed-out visitors go to sign in first, as they do for the dashboard.
3. **Feature pages**, each a shell:
   - **Deeper Insights** (/plus/insights): real numbers from your own scan history, including average score, counts per band (Excellent/Good/Poor/Bad), your most-scanned categories and your lowest-scoring recent products. This part works on day one because the data already exists.
   - **AI Shopping Assistance** (/plus/assistant): the chat layout, with an input box and suggested prompts ("Plan a week of high-protein lunches"), and a "Coming soon" note. No answers are generated yet.
   - **Offline Scanning** (/plus/offline): an explanation of how it will work, plus a status panel ("Not yet available on this device"). No offline storage yet.
4. **Membership details**: the plan, the renewal or lifetime status, and a note on how to manage billing.

## Not included (later steps)
- Actually answering questions in the assistant.
- Real offline scanning (saving products to the phone).
- Any change to pricing or checkout.

## Technical details
- New routes under `src/routes/_authenticated/`: `plus.tsx` (layout with `<Outlet />`), `plus.index.tsx`, `plus.insights.tsx`, `plus.assistant.tsx`, `plus.offline.tsx`, each with its own head().
- Shared `MembersOnly` gate component that uses `useMembership` (extended to return plan type and period end) and renders the locked panel for non-members. The UI gate is for display only.
- Insights data: a new `getScanInsights` server function with `requireSupabaseAuth` that also checks for an active subscription through the existing `has_active_subscription` DB function, so the data can't be reached by calling the function directly. It aggregates the user's `scans` rows (score, band via `bandFor`, and category joined from `products`).
- Feature copy and icons are reused from `PREMIUM_FEATURES` in `src/lib/premium.ts`, with a `to` path added to each feature.
- Add links from the dashboard and the header menu. No schema changes.
