# Remove the waitlist

The app now uses direct sign-up (Google/email via `/auth`), so the waitlist feature and all its wiring are removed. CTAs that opened the waitlist modal become direct sign-up links to `/auth`.

## Delete files
- `src/components/nura/waitlist-dialog.tsx`
- `src/components/nura/waitlist-context.tsx`
- `src/lib/waitlist.functions.ts`

## Update components that used the waitlist
- **`header.tsx`**: drop `useWaitlist` import and the "Join the waitlist" text button. The signed-out state keeps only the "Sign in" button (link to `/auth`). Optionally relabel it "Sign up" since the app is live, but keep it pointing to `/auth`.
- **`hero.tsx`**: drop `useWaitlist` import and the "Or join the waitlist for updates" secondary button. Keep the primary "Create your free account" button.
- **`final-cta.tsx`**: same as hero: drop the waitlist secondary button, keep the primary account button.
- **`page-shell.tsx`**: remove `WaitlistProvider` and `WaitlistDialog` from `PageShell`. In `PageCta`, replace the `openWaitlist` button with a `Button asChild` linking to `/auth` labelled "Create your free account".
- **`index.tsx`**: remove `WaitlistProvider` and `WaitlistDialog` wrappers. Update the meta description to drop "Join the waitlist for early access."
- **`dashboard.tsx`** and **`history.tsx`**: remove the `WaitlistProvider` wrappers (Header no longer needs it).

## Update legal copy
- **`terms.tsx`**: remove "The waitlist" section and the waitlist mention in the description.
- **`privacy.tsx`**: remove the waitlist email storage paragraph and the waitlist mention in the description.
- **`cookies.tsx`**: remove the waitlist form cookie line.
- **`__root.tsx`**: update the meta description to drop "Join the waitlist for early access."

## Database
- Run a migration to `DROP TABLE` `public.waitlist_signups` (and its RLS policies). The table is no longer written to or read.

## Verification
- Build is clean.
- Landing, auth, dashboard, and history pages render with no waitlist references and no broken imports.
- A grep for "waitlist" across `src/` returns nothing.
