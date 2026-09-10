# Welcome email

One short welcome email, sent once, to every new account — including people who sign up with Google.

## First: a sending address

Right now the app has no sending address of its own, so it can't send anything branded. This needs a domain you own (e.g. slainte.ie). Once it's added, emails come from something like `hello@notify.slainte.ie` instead of a generic sender.

Nothing else in this plan can go live until that's done, but I can build it all in the meantime.

## About the "shared data" screen

That screen isn't an email — it's Google's own consent prompt shown when someone signs in with Google. It can't be edited or removed from an email, and the welcome email is completely separate from it. The welcome email will contain only the copy below: no data notices, no legal boilerplate, no extra links.

## Draft copy

Subject: **You're in. Go scan something.**

> Hey {first name},
>
> Welcome to Sláinte.
>
> We've all eaten a yogurt that turned out to be dessert in a lab coat. That's not your fault — the label was never written for you.
>
> Point your camera at any barcode. Food, supplements, shampoo. You get a straight 0–100 score and a plain-English list of what's actually in there.
>
> No lectures. No guilt. Just the label, translated.
>
> Sláinte,
> Dylan

Plus one button: **Scan something** → the scanner.

Tell me if you want the tone sharper, softer, or signed differently.

## When it sends

- Sent right after an account is first created, whether by email/password or Google.
- Sent once per account, ever. Signing out and back in, or a second Google sign-in, never re-sends it.
- If someone's address bounces or they unsubscribe, the send is skipped quietly — sign-in and password-reset emails keep working regardless.
- A failed welcome email never blocks anyone from getting into the app.

## Technical notes

- Set up the sender domain, then scaffold the app-email templates (registry + server-only send helper).
- New template `src/lib/email-templates/welcome.tsx` in the existing brand style: white email background, brand green accents, one CTA button.
- Once-only guard: add a `welcome_email_sent_at` timestamp column to `profiles`; the send path claims it conditionally so concurrent sign-ins can't double-send.
- Trigger from a server function called after session creation on both auth paths (`auth.tsx` password sign-up and `auth.callback.tsx` Google callback) — profile row is guaranteed to exist there, and first name comes from the profile with a fallback greeting when it's missing.
- Idempotency key derived from user id + template name.
- No queue, cron, or email tables — delivery, retries and unsubscribe are handled by the platform.
