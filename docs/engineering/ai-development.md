# AI-assisted development

Lovable remains the founder's everyday editing workflow. The root README describes synchronisation with main; AGENTS.md warns against rewriting published history.

Proposed working convention:
- Keep changes small, reversible and scoped to one problem.
- Make larger developer changes on a separate branch; review and reconcile concurrent Lovable updates before merging.
- Read [AGENTS.md](../../AGENTS.md) before touching scoring, verified labels, membership or editorial examples.
- Prefer shared modules and tests over copying scoring or product rules into mobile.
- Distinguish shared backend changes, web-only UI changes and mobile changes that require a build or store review.

No GPT, Claude or Gemini API integration is required merely to edit source code. The eventual mobile build and AI-assisted editing workflow must be validated with the developer; no automatic mobile update capability is assumed.
