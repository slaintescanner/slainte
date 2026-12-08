# Deployment

The existing README identifies main as the Lovable-synchronised branch. The current reorganisation lives on a separate branch and must be reviewed before merging.

Suggested release gates: reconcile upstream changes; run tests, lint and build; verify scanner, product pages, history, authentication, swaps, membership and public routes in a safe preview; review migrations and secrets; approve merge and verify the actual published site. A Git commit is not proof of publication.

Native signing, store submissions, build automation, release channels and rollback are open decisions. Keep developer account ownership with Sláinte and document handover before release.
