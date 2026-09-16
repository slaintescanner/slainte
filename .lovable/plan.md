# Bigger product database + test scans in your history

## What you'll get

- Over 1,000 products stored locally (currently 827), each with a name, brand, ingredients and nutrition, and no duplicates.
- A set of fresh test scans — food and household/personal-care products — added to your own scan history so you can open each one and check the score, positives and negatives.

## 1. Grow the catalogue past 1,000

- Resume the bulk load from the open food database, filtered to Ireland and the UK, with slow pacing so it doesn't get cut off again.
- Only keep complete records: a real product name, a usable ingredient list, and the core nutrition values.
- Duplicates are impossible by design — barcode is the primary key, and the load skips any barcode already stored. I'll also run a duplicate check on names/brands and drop near-identical repeat entries of the same item.
- Top up the non-food side (household and personal care) from the open products and beauty databases, since only 6 of those are stored today.
- Confirm the final count is above 1,000 and report the split between food and non-food.

## 2. Test scans in your history

- Pick roughly 10 products already verified through the app's own scorer — a mix of good and bad scores, food plus at least two household/cosmetic items.
- Score each one through the live scoring code (never a typed-in number), then add them to your scan history with the real name, brand, image and score.
- Spread the timestamps across the last few days so the history list looks natural.
- Check the history page in the app afterwards and confirm every entry opens to a working product page.

## Technical notes

- Seeding runs through `psql` against the `products` table with `ON CONFLICT (barcode) DO NOTHING`, so community-submitted and photo-sourced rows are untouched.
- Non-food rows come from Open Products Facts / Open Beauty Facts via the existing adapters' shape, `source` set accordingly.
- Test scans insert into `public.scans` for user `dylanofarrellmedia1@gmail.com`, using `score` and `score_breakdown` produced by the project's scorer, not hand-written values.
- No app code changes are needed for this task; it is data only.
