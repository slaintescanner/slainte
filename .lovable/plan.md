# Enable auto-confirm email signups

## Goal

Sign-ups with email and password should create the account immediately, without requiring the user to click a confirmation link in their inbox.

## What changes

- Update the Lovable Cloud auth configuration to set `auto_confirm_email: true`.
- Keep email/password signups enabled, keep Google sign-in as-is, and keep password reset emails working.
- The existing "Check your email" state in the sign-up UI will no longer be reached for new sign-ups; the app will sign the user in right away and redirect to the dashboard.

## Out of scope

- No custom sender domain or email-template changes.
- No changes to sign-in, password reset, or Google OAuth flows.
- No UI code changes required; the current `/auth` page already handles both confirmed and instant sessions.

## Verification

- After applying, create a new account with email/password in an incognito window and confirm the user is signed in immediately and redirected to the dashboard without an email confirmation step.
