# Security and access

The repository is private. Keep owner control of GitHub, Lovable, database and app-store accounts. Grant developers only the access needed for their work.

The committed environment files contain configuration names including Supabase publishable settings, PostHog browser settings and a development payment client token. Names alone do not prove safety. Review token exposure, RLS policies and historical commits before onboarding. The existing server client expects SUPABASE_SERVICE_ROLE_KEY, which must never be embedded in a client or example with a real value.

[.env.example](../../.env.example) contains placeholders only; existing tracked environment files and ignore rules remain unchanged pending Lovable compatibility and security review. Do not commit additional private secrets. If a secret is found exposed, rotate it and agree remediation without casually rewriting Lovable history.

Server functions must verify the bearer and entitlement when applicable. Retain private photo handling and label provenance. Avoid personal information in analytics events. This document is a checklist, not a completed security audit.
