# Gluten Free badge

Add "Gluten free" as a positive badge on the product result page, sitting alongside the existing "Low in sugars" / "Good source of protein" style positives.

## What you'll see

- When a product is gluten free, a green "Gluten free" row appears in The Good Stuff section, same style as the other positives.
- Products that aren't gluten free show nothing — no change at all.

## How it's detected

- The product data already carries label tags from the product database (Open Food Facts `labels_tags`, e.g. `en:gluten-free`) — stored in the existing `Product.labels` field, which is currently only used to detect "organic".
- A product counts as gluten free when its labels include a gluten-free tag, **or** when the label text/ingredients explicitly state "gluten free". Products that merely don't list gluten in allergens do NOT get the badge (absence of gluten in allergens is not a gluten-free claim).

## Changes

1. `src/services/score/nutrientPanel.ts` — add a "Gluten free" positive row (concern `none`) when `isGlutenFree(product)` is true.
2. `src/services/score/thresholds.ts` (or a small helper in `nutrientPanel.ts`) — `isGlutenFree()` check against `product.labels` + ingredient text.
3. No score impact — presentation only, like the other badge rows.

## Memory

Save a project memory: "Gluten Free is a product badge like High in protein / Low in sugars — show it as a positive badge when the product claims gluten free."

## Verify

- Build passes.
- Playwright: check a gluten-free product shows the badge in The Good Stuff; a normal product does not.
