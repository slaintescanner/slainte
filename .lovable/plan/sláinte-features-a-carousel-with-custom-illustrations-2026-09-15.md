# Sláinte+ features: a carousel with custom illustrations

## What changes

The three premium cards become a swipeable carousel of four, each with its own hand-drawn style illustration instead of a generic icon.

Cards:
1. **Offline Scanning** — an apple leaning into a scan beam, scan line crossing it.
2. **AI Shopping Assistance** — a friendly robot broccoli holding a shopping list.
3. **Deeper Insights** — a carrot standing beside a small rising chart.
4. **Lifetime Launch Membership** (new) — "Once off, for life. Early supporters get extra goodies." A jar/bottle character with a small founder's badge or ribbon.

Carousel behaviour: arrows either side, dots underneath, drag/swipe on mobile, one card at a time on phones and two to three on desktop.

## Illustration style

Consistent set so it reads as one family: flat, soft-edged characters in the Sláinte greens with a cream background and warm accent, gentle line weight, no drop shadows, no gradients, transparent background so they sit on the cards. Same character proportions and same eye/face treatment across all four.

## How we do it

I draft the four illustrations first and show them to you here. Nothing goes on the page until you approve them; if any one feels off, I regenerate just that one before shipping.

## Technical details
- Generate four transparent PNGs into `src/assets/premium/` (`offline-apple.png`, `ai-broccoli.png`, `insights-carrot.png`, `lifetime-jar.png`), premium quality, square, matched prompt scaffolding for a consistent set.
- Replace the `grid` of `Feature` cards in `src/routes/how-to-use.tsx` with a carousel built from the existing `@/components/ui/carousel` (embla) — `CarouselContent`/`CarouselItem` at `basis-full sm:basis-1/2 lg:basis-1/3`, `CarouselPrevious`/`CarouselNext`, plus a small dot indicator row.
- `Feature` gains an `image` prop rendering the illustration (`h-24 w-24`, lazy) in place of the icon circle; unused lucide imports (`ListChecks`, `Zap`, `ShieldCheck`) removed if nothing else uses them.
- No copy changes to the existing three descriptions; new card copy as above. No data or scoring changes.
