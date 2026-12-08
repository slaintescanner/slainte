# Integrations

| Integration | Existing code |
| --- | --- |
| Lovable Cloud / Supabase | `src/integrations/supabase/`, `src/integrations/lovable/` |
| Authentication | Supabase clients, auth attacher/middleware and authenticated routes |
| Stripe | `src/lib/stripe.server.ts`, `src/utils/payments.functions.ts`, payment webhook route |
| PostHog | `src/lib/posthog.ts`, `src/lib/analytics.ts` |
| Email | `src/lib/email-templates/`, Lovable email routes and welcome/contact functions |
| Web barcode scanning | `src/features/scanner/services/webScanner.ts`; ZXing and Barcode Detector packages |
| External catalogue sources | [Data sources](../database/data-sources.md) |

Keep server credentials on the server. Do not copy secret-bearing integrations into a mobile client. Existing web Stripe flows are not evidence of compliant mobile in-app purchasing; agree the mobile payment and entitlement approach separately.
