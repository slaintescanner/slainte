# Fix the big gaps in the Story page ("The moment it clicked")

## Why the space is there

The new "moment" story text was edited in the preview but never saved into the code. It also contains runs of 3–4 blank lines between sentences, and the preview turned each of those blank-line runs into extra empty paragraphs — that's the tall stack of space you're seeing. The code still has the old three short paragraphs.

## The fix

Rewrite the "The moment it clicked" section in `src/routes/family.tsx` with your new story, saved properly in the code:

- Replace the three old paragraphs with the full new text (grandad's illness, the Fulfil bar, "The information is there. It's just broken." … "So we built Sláinte.").
- Every sentence/group becomes its own normal paragraph — the 3–4 blank-line runs are collapsed to a single paragraph break, so the story reads with even, normal spacing instead of huge gaps.
- The other two short paragraphs in that section are removed (you replaced them with the longer story).

No other sections, styling, or pages are touched.

## Technical details

- One file edited: `src/routes/family.tsx` (the `StorySection id="moment"` block).
- Paragraphs render inside the existing `space-y-4` wrapper, so spacing stays consistent with the rest of the page.
- Build check afterwards to confirm the page renders cleanly.
