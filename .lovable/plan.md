# Send signed-in users straight to the scanner

Right now, signing in with Google returns you to the marketing landing page, and email sign-in lands on the dashboard. Neither is what you want: after login the app should open the scanner.

## What changes

1. Default post-login destination becomes `/scan` instead of `/dashboard` (email sign-in, email sign-up with an instant session, and the already-signed-in bounce on the auth page).
2. Google sign-in returns to a dedicated callback path instead of the site root, so it no longer dumps you on the landing page. After the session is hydrated, it forwards to `/scan` (or to the saved return path if you were sent to login from another page).
3. The landing page stays public, but when a signed-in visitor opens it on any device they are forwarded to `/scan` instead of seeing the "Create your free account" hero.
4. The password reset email keeps pointing at `/reset-password`; after a successful reset the user continues to `/scan`.

Sharing and SEO are unaffected: all content pages stay public and crawlable, and the landing page still renders normally for visitors who are not signed in.

## Technical notes

- `src/routes/auth.tsx`: `safePath` fallback changes to `/scan`; `signInWithOAuth` uses `redirect_uri: ${window.location.origin}/auth/callback` and passes the intended path through so it survives the round trip.
- New `src/routes/auth.callback.tsx` (`/auth/callback`): client-only, waits for the Supabase session, then navigates to the intended path with `replace: true`; falls back to `/auth` if no session arrives.
- `src/routes/index.tsx`: uses the existing session hook to redirect signed-in users to `/scan` with `replace: true`, rendering the landing content only for guests (no flash of the wrong screen, no change to the route's public status or metadata).
- `/dashboard` and `/history` remain reachable from the Account menu in the header.
