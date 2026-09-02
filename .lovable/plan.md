# Align footer nav with signed-in header nav

## Goal
Make the footer link columns match the new signed-in header navigation so users can reach the four new pages from the bottom of every page.

## What exists now
- The signed-in header shows: How to use, Family, Sovereignty, Together (links to `/how-to-use`, `/family`, `/sovereignty`, `/together`).
- The footer has a "HOW TO USE" column linking to `/how-nura-works`, `/nura-score`, `/scan` — these no longer match the header.
- `/how-nura-works` is a fully built explainer page you can review at `/how-nura-works`.

## Changes
1. Update `src/components/nura/footer.tsx`:
   - Replace the "HOW TO USE" column links with the four header nav items:
     - How to use → `/how-to-use`
     - Family → `/family`
     - Sovereignty → `/sovereignty`
     - Together → `/together`
   - Rename the column heading from "HOW TO USE" to "NURA" (or keep it as a short label that fits the four items).
2. Leave the "LEARN MORE" column unchanged.

## Out of scope
- No content will be added to the four placeholder pages; the user is building that separately.
- The existing `/how-nura-works` page is preserved and can still be reached directly or linked from elsewhere later.

## Verification
- Type-check the project.
- Confirm the footer renders the four new links and they navigate correctly.
