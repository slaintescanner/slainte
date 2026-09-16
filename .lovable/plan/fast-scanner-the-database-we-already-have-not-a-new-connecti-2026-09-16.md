# Fast scanner: the database we already have, not a new connection

## The answer to "database or API?"

Nothing needs connecting. The app already runs on Lovable Cloud, which is a real
database (the same underlying technology as Supabase), and it already talks to
the open product APIs. The scanner is slow and misses products because of **how
the lookups behave**, not because a database is missing:

1. **No time limits.** Every lookup walks the external sources one by one —
  Open Food Facts, USDA, the supplement database, then a web search that scrapes
   pages and asks AI to read them. Nothing is capped, so one slow source blocks
   the whole scan.
2. **The slow fallback runs in the scan.** When nothing has the barcode, the scan
  waits for the web-search + AI path, which takes tens of seconds and is failing
   right now (the AI gateway credits are exhausted).
3. **The cache expires.** A product found once is stored in the database, but
  after 7 days it re-looks-up live — so an already-known product gets slow again.

## The plan

### A. Make every source time-boxed and parallel

- Give each external source a hard limit (about 4 seconds). A source that
doesn't answer in time is skipped — the scan moves on.
- Run the independent sources at the same time instead of one after another.

### B. The cache answers instantly; refreshes never block a scan

- A product already in the database is returned immediately, every time —
no live re-lookup first, whatever its age.
- Refreshing a stale record happens in the background: the person scanning sees
today's cached answer now, and the improved answer on a later visit.
- Only brand-new barcodes hit the live sources.

### C. Pre-seed the database with popular products

- Bulk-load a starter set of Irish and UK shelf products (a few thousand rows)
from the open food database into the app's own `products` table, with the
ingredient lists and nutrition panels included.
- Common supermarket scans then never touch the internet at all — the answer is
already local and instant.

### D. Cap the slow web fallback

- The web-search + AI-reading path runs only after the fast sources have
answered or timed out, behind its own time budget (about 10 seconds total),
and never twice for the same barcode in a short window (already partly in
place).
- Until the AI gateway has credits again, the scan reports "not found" quickly
and honestly instead of hanging.

### E. Verify with real barcodes

- Re-test the known barcodes (Fulfil, Oreo, Flahavan's, the Astonish cleaner)
and a handful of Irish own-label codes, measuring how long each lookup takes.
- A "fast path" scan (cached or seeded) should return in well under a second.

Can we do a mass scan to build the database? I can also start scanning locally 

## What this does not change

- Scores stay deterministic and never fabricated; provenance and source labels
stay exactly as they are.
- No new service accounts, no new API keys, no changes to the design.