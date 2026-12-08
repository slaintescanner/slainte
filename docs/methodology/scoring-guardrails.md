# Scoring guardrails

- Use the shared category scoring functions and minimum-data checks for product pages, history, insights, editorial examples and swaps.
- Keep missing data distinct from declared zero and estimated values explicitly marked.
- Keep score bands and caps in the existing source of truth; do not silently override them in UI.
- Preserve category protections for sweet bakery, snacks, condiments, alcohol, breaded foods and sweetened drinks/yoghurts.
- Existing whole-food treat, festive and reviewed barcode rules are scoped exceptions; do not generalise them without tests and approval.
- Keep food, supplements and non-food products on their intended paths; reject pet-food records.
- Display-only macros and copy must not change scores.

See [AGENTS.md](../../AGENTS.md) and source tests for detailed requirements. The code controls exact precedence.
