# Simplify the product page header

Reduce the product page header to just the product image and a single-line product title.

## What changes on screen

On `/product/$barcode`:

- Keep the product image at the current size and placement.
- Replace the two-line "Original" / "Dairygold" layout with one line of text: `{brand} {name}` (e.g. "Dairygold Original").
- If the product category reads naturally as part of the name (e.g. "Butter"), include it so the line becomes `{brand} {name} {category}` when category is present.
- Remove the separate brand subheading and the uppercase tag row that currently shows category / retailer / "Irish product" / barcode, so the header contains only the image and the single title line.

## Technical notes

- Edit `src/routes/product.$barcode.tsx`:
  - Collapse the `<header>` content so it contains only `<ProductImage>` and one heading element.
  - Build the heading from `product.brand`, `product.name`, and optionally `product.category`.
  - Remove the existing tags `<div>` and the standalone brand `<p>`.
- Preserve the existing `head()` metadata logic (it already uses `product.name`).
- No backend or scoring changes.
