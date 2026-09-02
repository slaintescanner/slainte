# Land on the dashboard after signing in

Right now signing in sends you straight to the scanner, so the first thing you see is the camera permission prompt. Instead, sign-in should land on your dashboard, where you choose when to start a scan.

## What changes

1. The default post-login destination becomes `/dashboard` instead of `/scan` — email sign-in, email sign-up with an instant session, Google sign-in (via the callback page), and the already-signed-in bounce on the sign-in page.
2. If you were sent to sign-in from another page, you still return to that page afterwards; only the default changes.
3. The scanner stays exactly as it is, reached from the dashboard's scan button — the camera prompt then appears because you asked for it.

No changes to public pages, sharing, or SEO.

## Technical notes

- `src/routes/auth.tsx`: `safePath` fallback becomes `/dashboard`.
- `src/routes/auth.callback.tsx`: `safePath` fallback becomes `/dashboard`.
- `src/routes/reset-password.tsx`: post-reset continuation follows the same default (checked and aligned to `/dashboard`).
- `/dashboard` already lives under the authenticated layout, so the gate and bearer handling are unchanged.
