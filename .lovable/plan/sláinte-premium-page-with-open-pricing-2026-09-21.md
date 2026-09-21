# Sláinte+ premium page with open pricing

Turn the "Go further with Sláinte+" block into a real membership page: the same feature cards you already have, an open pricing bar where people choose what they pay, a lifetime option, and a working checkout.

## Pricing recommendation

Yuka charges 15 euro a year. Suggested Sláinte pricing, cheaper at the entry point and open above it:

- Yearly, open pricing bar: 9 / 12 / 15 / 20 / 30 euro a year, preselected at **12 euro**.
- Lifetime Launch Membership: **39 euro** once off, limited to early supporters.
- Free stays free: scanning, history, better choices.

Tell me if you want different numbers and I will use yours.

## What gets built

1. New page at `/premium`
   - Header: "Premium version" label, "Become a member, support Sláinte", short paragraph on why membership funds the work.
   - The four existing feature cards (offline scanning, AI shopping assistance, deeper insights, lifetime launch membership) reused from the current carousel, laid out as a 2x2 grid on desktop with the same illustrations.
   - "Open pricing, commitment free" section: large live price ("12 euro/year"), a slider with five stops, and a "Become a member" button.
   - A separate lifetime card underneath with its own button.
   - Small line confirming cancel any time and that the amount is what you choose.

2. Existing entry points now open the page
   - On `/how-to-use`, the Sláinte+ section's button goes to `/premium` (the free sign-up button stays as it is).
   - Premium mentions elsewhere (sovereignty page, hero copy) link to `/premium`.

3. Real payments
   - Enable Lovable's built-in payments, then create the products: one yearly membership per price stop plus the lifetime one-off.
   - "Become a member" starts checkout for the selected amount. Signed-out visitors sign up or sign in first, then return straight to checkout.
   - After a successful payment the person lands back on their dashboard with membership active; a small "Member" state shows on the dashboard.

4. Membership record
   - A `subscriptions` table keyed to the user records plan (yearly or lifetime), chosen amount, status and renewal date, written by the payment webhook, readable only by that user.
   - Premium features themselves stay as they are for now; this plan covers the page, the purchase and the membership state.

## Technical notes

- Route `src/routes/premium.tsx` with its own head metadata (title, description, og tags), plus a shared `PREMIUM_FEATURES` list extracted from `how-to-use.tsx` into a small module so both pages read the same source.
- Price stops live in one constant so copy and checkout cannot drift.
- Payments: `recommend_payment_provider` then the matching enable tool, products created per price stop, checkout started from a server function, webhook under `src/routes/api/public/` verifying the provider signature before writing the subscription row.
- New table `public.subscriptions` with GRANTs, RLS enabled, user-scoped select policy; writes only from the webhook via the service role.
- Requires a Pro plan or higher for payments; I will confirm before enabling.

## Open questions

- Confirm the price stops and the lifetime amount.
- Which country your business is registered in (needed for tax handling when payments are enabled).
