import labels from "./journal-next-labels.json";
import { SCORE_EXAMPLES, type ScoreExample } from "./day-score-examples";
import { DAY30_PAIRS } from "./day30-examples";

const cola = DAY30_PAIRS.find((pair) => pair.id === "08")?.a?.product;
const yoghurt = SCORE_EXAMPLES["yoghurt"];

export const NEXT_SCORE_EXAMPLES: Record<string, { title: string; intro: string; items: ScoreExample[] }> = {
  "rice-cakes": {
    title: "Two verified labels, scored with the scanner rules",
    intro: "Kallo's manufacturer declaration and this specific Irish Snack a Jacks listing have enough data to calculate a score. Kelkin remains a label discussion above, not a guessed score.",
    items: labels.rice as ScoreExample[],
  },
  "smoothie-cola": {
    title: "The Irish Naked bottle and regular Coca-Cola",
    intro: "These scores use the exact label records below. The smoothie and cola have different ingredients, even though both contain substantial drink sugars.",
    items: [labels.naked as ScoreExample, ...(cola ? [{
      label: "Coca-Cola Original Taste", product: cola, serving: "330 ml",
      source: "https://www.tesco.ie/shop/en-IE/products/254855716",
      note: "This card shows the 330ml can: 34.98g total sugars. The table above uses 300ml for an equal-volume comparison.",
    }] : [])],
  },
  "no-added-sugar": {
    title: "Naturally occurring sugar versus sweeteners: real scores",
    intro: "Two Irish-available yoghurt labels illustrate why total sugar alone cannot decide the score. MiWadi is discussed separately above: its prepared-drink nutrition must not be confused with the concentrate.",
    items: (yoghurt?.items ?? []).map((item) => ({ ...item, label: item.product.brand === "Glenisk" ? "Plain milk and cultures" : "Sweetened with aspartame and acesulfame K" })),
  },
};