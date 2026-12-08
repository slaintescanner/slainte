# Analytics

Existing browser event sink: `src/lib/analytics.ts`; PostHog integration: `src/lib/posthog.ts`.

Defined events cover scanner opens/closes, permission outcomes, barcode detection, lookup start/found/not-found/failure, and protein-calculator/article interactions. The code describes an event sink that avoids images and personal data; maintain that boundary and review all event payloads.

Suggested reporting separates acquisition, signup, scan activation, repeat use and membership conversion. Use consistent campaign attribution and never include private user identifiers in public campaign reports. No live analytics account has been audited here.

The [North Star and proposed habit metric](../../.lovable/north-star/product-strategy.md#success-measures) are defined in the product strategy; review instrumentation and metric definitions before adoption.
