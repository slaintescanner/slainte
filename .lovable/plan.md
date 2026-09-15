# Step wizard — spacing and alignment polish

Fix the empty space and alignment inside the step-by-step form on How to use. No copy changes, no behaviour changes.

## Problems (confirmed from screenshots)

- A large empty band sits between the numbered progress circles and the step content on every step.
- On short steps (1 and 2) the text floats in the middle of the tall phone, leaving dead space above and below it.
- The panel height jumps between steps, so the whole card resizes as you click through.
- Step 4's phone screen is clipped: the last ingredient row ("E300") is cut off at the bottom.
- The camera screen's top label reads cramped ("SCANNERSLÁINTE" runs together).

## Fixes

- Reduce the gap under the progress circles (mb-14 → mb-10) so content starts closer.
- Keep the text column vertically centred beside the phone, but give the content area a steady minimum height so the panel stays the same size on every step (no jumping).
- Shrink the mini phones slightly (max-w ~200px) so the left/right proportions feel balanced on short steps and there is less dead space beside the text.
- Step 4 phone: tighten the ingredient rows (smaller padding, shorter note text, drop the footer line) so everything fits inside the screen without clipping.
- Camera screen header: smaller tracking so "Scanner" and "Sláinte" read as two words.

## Technical details

- All changes in `src/components/nura/step-wizard.tsx` (grid alignment, min-height, phone max-width, WhatsInsideScreen spacing, CameraScreen header).
- No changes to steps copy, colours, or navigation logic.
