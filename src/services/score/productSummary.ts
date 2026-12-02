/**
 * Short curated summaries shown under the score, keyed by barcode. Each one is
 * written from that product's verified label only. Display only: the score is
 * never changed by anything here. Products without a summary keep the chips.
 */
const PRODUCT_SUMMARIES: Record<string, string> = {
  // Melody's Food Co Wholefood Energy Bar (nutrition estimated from the recipe).
  "0299001000041":
    "Oats, nuts, dates and honey with no additives at all. The honey, dates and coconut oil make it sweet and rich, so it is a good snack rather than a free pass.",
  // Guinness Draught 440 ml can.
  "5000213027738":
    "A traditional recipe made with just water, barley, hops and yeast, with low sugar and zero artificial additives. It is capped at 20 Bad solely because alcohol carries a hard health ceiling.",
  // Supernature Peanut Butter Cups.
  "5391534340027":
    "Calorie-dense chocolate, but made with only four real kitchen ingredients and zero palm oil or emulsifiers.",
  // Joe's Farm root vegetable crisps.
  "0299001000027":
    "Fried and salted root veg with genuine farm provenance, free of flavour enhancers and artificial additives.",
  // Mella's butter fudge.
  "0299001000010":
    "A sugar-heavy treat made with real Irish butter and no palm oil. It does carry one additive, propylene glycol, so keep it for the odd occasion.",
  // Nibbed Hot Cacao Starter Kit.
  "5391552510082":
    "Just ground organic cacao beans, with almost no sugar and plenty of fibre and protein. The natural cocoa butter makes it rich in fat and calories, which keeps it at Good.",
  // Glenisk Kefir Natural Yogurt 1 kg.
  "0299001000058":
    "Skimmed milk fermented with 17 live cultures, and nothing added. Light at 40 kcal per 100 g with almost 5 g of protein and only the milk's own sugar.",
  // Flahavan's Organic Porridge Oats.
  "5099801003018":
    "One ingredient: organic wholegrain oats. Plenty of fibre and protein, almost no sugar or salt, and zero additives.",
};

export function productSummary(barcode: string | undefined): string | undefined {
  return barcode ? PRODUCT_SUMMARIES[barcode] : undefined;
}
