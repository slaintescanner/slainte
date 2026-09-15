# Custom illustrations: green logo apple + homepage step icons

## What
Two connected illustration jobs:
1. The hand-drawn apple above "Go further with Sláinte+" on /how-to-use is currently red. The Sláinte logo apple is bright lime green (≈ #8ccf3f). Recolour the heading apple's body to the logo green so it reads as "the logo apple with a sparkling plus".
2. The homepage "How it works" step cards (Scan / Score / Understand in `src/components/nura/steps.tsx`) use generic stock icons. Replace them with custom hand-drawn characters in the same 1930s rubber-hose style as the existing premium set (offline-apple, ai-broccoli, insights-carrot, lifetime-jar, plus-apple).

## How

### Part 1 — green apple
- AI-edit the existing `src/assets/premium/plus-apple.png`: keep composition, outline style, leaf, dot eyes, cream mitten hands, shoes and the sparkling green plus exactly as they are — change only the apple body fill from muted red to the logo's bright lime green (≈ #8ccf3f) with the same soft shading.
- Overwrite the file in place (plain project image, no asset pointer); the import in `src/routes/how-to-use.tsx:127` needs no code change.

### Part 2 — step icons
- Generate three transparent PNGs (816×816) into `src/assets/steps/`, same style rules as the premium set: thick dark green-black outlines, muted greens + cream, gentle line weight, no gradients, no drop shadows, character-forward so they read at small size (~56–72px):
  - **Scan** — the apple mascot holding a phone with a barcode on its screen.
  - **Score** — the apple mascot next to a big round gauge/score dial pointing high.
  - **Understand** — the apple mascot peering through a magnifying glass at a small ingredient list.
- Update `src/components/nura/steps.tsx`: replace the `icon: LucideIcon` field with an `image` field pointing at the new PNGs; render `<img>` in place of the `<step.icon>` svg inside the existing rounded tile (drop the tile's icon colouring, keep the tile itself or soften it to suit the character).
- No copy changes; step titles and descriptions stay verbatim.

## Verification
- Check the recoloured apple's dominant pixels match the logo green.
- Playwright screenshot of /how-to-use (heading icon) and / (three step cards) to confirm style, size and alignment.
- Build clean.

## Not changing
- The "Offline Scanning" carousel apple on /how-to-use stays red unless you want it matched too — say the word.
- No copy, layout, or scoring changes.
