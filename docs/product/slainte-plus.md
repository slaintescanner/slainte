# Sláinte+

Source: `src/lib/premium.ts`, authenticated `plus.*` routes, `src/utils/payments.functions.ts`.

The owner has not accepted any of the four premium features as launch-ready. Better Swaps and Deeper Insights have existing implementations and are marked ready in the premium definitions; audit and reuse them before completing the deliverables. Offline Scanning and AI Shopping Assistance have Coming Soon routes. A lifetime membership option and yearly pricing controls are defined in code; avoid duplicating prices here as they can change.

Member-only data must be checked on the server in addition to the UI MembersOnly wrapper. The mobile payment approach and entitlement synchronisation remain release decisions.

[Sláinte+ roadmap and completion criteria](../../roadmap.md) are maintained in the root roadmap, not duplicated here.
