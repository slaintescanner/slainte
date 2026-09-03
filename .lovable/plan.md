# The published site is running an old build

## What the screenshots show

Both screenshots are from **slainte.lovable.app** — the published site, not the preview. The page shows:

- the band "Consider" (removed when we collapsed to four bands: Excellent / Good / Poor / Bad)
- the bullet reasons list under the score (removed)
- separate "Additives" card and "Nutrition per 100 g" number cards (replaced by the Negatives / Positives dropdowns)

Every one of those was changed in the preview code. So this is not a scanner or scoring bug: the published deployment is simply older than the current preview. All the recent work — four-tier bands, the rebalanced weights, the Negatives/Positives panel, the additive dropdown, the header cleanup, the refresh button — lives in the preview build only until the site is published again.

## Plan

1. Publish the app so the live site serves the current build.
2. Re-scan the Saxa salt on slainte.lovable.app and confirm it now shows the four-tier band, no bullet list, and the Negatives / Positives dropdowns.

Nothing needs to change in the code for this. If after publishing the live page still shows the old layout, it is a stale browser cache on the phone and a hard reload (or reopening the tab) clears it.

## Note on the score itself

Under the current engine that product will not score 56 with the "Consider" label any more — "Consider" no longer exists, and salt at 47.25 g/100 g pushes it into the low bands. Once you have the new build live, tell me the number you see and whether it reads right for a table salt, and I can look at how salt-only products are treated.
