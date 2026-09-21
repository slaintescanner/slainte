# Sláinte welcome email

Send one branded welcome email the moment someone creates an account, from hello@tryslainte.com.

A timed multi day series is not part of this: Sláinte's own email is for emails a person triggered themselves. A drip campaign would need a separate marketing email tool.

## Step 1: connect the sender domain (your action)

Nothing can send until tryslainte.com is verified as a sending address. That is a short setup where a few records get added for you, then verification finishes in the background. I will open that setup for you first.

Once verified, sign in and password reset emails also start coming from Sláinte instead of the default sender.

## Step 2: the welcome email

Designed to match the app: dark green Sláinte wordmark, the Scan / Score / Understand characters, plenty of space, no em dashes.

Content:
- Subject: Welcome to Sláinte
- A one line welcome and what Sláinte does: scan a barcode, get a score out of 100, understand why.
- What the four ratings mean, in a short table: Excellent 75 to 100, Good 50 to 74, Poor 25 to 49, Bad 0 to 24, plus the note that a product with no reliable data gets no score rather than a guess.
- One clear button: Scan your first product.
- A line that membership is optional and scanning stays free.
- No discount, no upsell, no pushing the membership page.

Lovable adds an unsubscribe line at the foot of every app email automatically and hosts that page. It cannot be removed.

## Step 3: when it sends

Triggered once per new account, right after sign up succeeds, whether the person signed up with email or Google. It uses the account id as its key so a retry or a repeated confirmation never sends twice.

Signing in again never resends it.

## Step 4: checking it works

After the domain is verified I will send a real welcome email to an address you choose and confirm it arrived, then show you delivery results so you can see sends, bounces and unsubscribes.

## Technical notes

- Prerequisite: email domain provisioning for tryslainte.com via the email setup dialog. No scaffolding runs against an unconfigured domain.
- `email_domain--scaffold_transactional_email_templates` creates `src/lib/email-templates/registry.ts`, `send-email.ts` and the preview route. `SITE_NAME` set to Sláinte; `SENDER_DOMAIN` / `FROM_DOMAIN` left as scaffolded.
- New template `src/lib/email-templates/welcome.tsx` exporting `template` satisfying `TemplateEntry`, built from `@react-email/components` with inline style constants and a white `Body`. Brand tokens read from `src/styles.css`. Registered in `TEMPLATES` as `welcome`.
- Score bands sourced from `src/services/score/thresholds.ts` (SCORE_BANDS) so the copy cannot drift from the engine.
- Trigger: a new server function in `src/utils/account.functions.ts` protected by `requireSupabaseAuth`, calling `sendTemplateEmail('welcome', email, { idempotencyKey: 'welcome-' + userId })`. Called once after session creation from `src/routes/auth.tsx` and `src/routes/auth.callback.tsx`, guarded by a `welcome_email_sent_at` timestamp column on `public.profiles` (migration with existing RLS; the server function sets it) so it is exactly once per account, not once per sign in.
- `{ sent: false, reason: 'recipient_suppressed' }` is treated as a normal outcome and simply stamps the column; a thrown `EmailAPIError` is logged and never blocks sign in.
- No queue, cron, suppression or unsubscribe tables. Delivery verified via email logs.
