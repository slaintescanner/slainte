# Change Family nav label to Story

## Goal
Update the signed-in header navigation so the link that currently reads "Family" reads "Story" instead.

## Changes
1. In `src/components/nura/header.tsx`:
   - Change the visible text of the link that points to `/family` from `Family` to `Story`.
   - Leave the route path `/family` unchanged to avoid breaking existing links/bookmarks.

## Out of scope
- No route or file renames (e.g., `src/routes/family.tsx` stays as is).
- No footer changes unless requested.

## Verification
- Type-check the project.
- Confirm the header shows the signed-in nav order: How to use, Story, Sovereignty, Together.
