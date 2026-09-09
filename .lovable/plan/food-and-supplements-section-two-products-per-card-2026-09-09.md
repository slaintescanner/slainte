# Food and supplements section: two products per card

## What changes

On the homepage "Food and supplements." section:

- Remove the little labelled pills (Protein bar, Cereal, Drink, Snack / Vitamin, Mineral, Protein powder, Creatine) and their icons entirely.
- Each card shows two well-known products instead of one, stacked as product rows: photo, short name, score and the matching coloured dot.
- Rows stay non-clickable, as before.

## Products

Chosen from products already scanned in the app, so photos and scores are real, not invented:

- Food: What are some highly rated products currently in Ireland? Make them. Scan them internally and create the tabs
- Supplements: use a whey protein, some creatine, and maltodextrin, find Irish products , make the scan real and use that data. 
- &nbsp;
- If any of those has no usable photo, the fallback picks are Keogh's Crinkle Cut crisps (food) and Valio Profeel protein milkshake (supplements).

## Technical notes

- Edit `src/components/nura/categories.tsx` only: drop the `items` array, the Lucide icon imports and the `<ul>` pill list; change `featured` to a `products` array of two entries and map over it reusing the existing row markup and `bandFor()` dot colouring.
- Get each new product's score by running the existing `calculateFoodScore` against its cached record (barcodes: 5056784908907 Monster, 5060221203616 Carb Killa) and hardcode the resulting number and short name, matching the current pattern.
- New product images: save the existing Open Food Facts front images as project assets (same approach as the current Tayto/Kinetica assets) so the section does not depend on a remote host.
- No scoring, database or layout-system changes.

## Verification

Typecheck plus build, then a desktop and mobile screenshot of the section confirming four product rows with correct scores and dot colours.