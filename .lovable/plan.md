# Recolour the Sláinte+ heading apple to logo green

## What
The hand-drawn apple above the "Go further with Sláinte+" heading on /how-to-use is currently red. The Sláinte logo apple is bright lime green. Recolour the heading apple's body to the logo green so it reads as "the logo apple with a sparkling plus".

## How
1. AI-edit the existing image `src/assets/premium/plus-apple.png`: keep the composition, outline style, leaf, dot eyes, cream mitten hands, shoes, and the sparkling green plus exactly as they are — change only the apple's body fill from muted red to the logo's bright lime green (≈ #8ccf3f), with the same soft shading.
2. Overwrite `src/assets/premium/plus-apple.png` (it is a plain project image, no asset pointer), so the existing import in `src/routes/how-to-use.tsx:127` picks it up with no code change.
3. Verify the new file's dominant colour matches the logo green and check the section in the preview.

## Not changing
- The carousel character apple ("Offline Scanning" card) also stays red unless you want it matched too — say the word and I'll recolour it the same way.
- No copy, layout, or scoring changes.
