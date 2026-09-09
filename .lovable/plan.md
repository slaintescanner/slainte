# Food & Supplements cards: icons + featured products

All edits in `src/components/nura/categories.tsx`. Nothing is tappable — display only.

## 1. Icons on the pills

Each text pill gets a playful Lucide icon (same style as the nutrient/score icons):

- Food: Protein bar → `Beef`, Cereal → `Wheat`, Drink → `CupSoda`, Snack → `Cookie`
- Supplements: Vitamin → `Pill`, Mineral → `Gem`, Protein powder → `Dumbbell`, Creatine → `Zap`

## 2. One featured product per card

Below the pills, a compact product tile using existing assets:

- **Food** → Tayto Cheese & Onion, image + name + score badge "21 · Bad" (red tone)
- **Supplements** → Kinetica High Protein Milkshake, image + name + score badge "34 · Poor" (amber tone)

Rounded image on the left (like the phone demos), name in bold, score badge with the
band colour — matching the comparison section's visual language.

## Out of scope

- No links to product pages.
- No new product data or score changes.
- Carrot mascot stays.
