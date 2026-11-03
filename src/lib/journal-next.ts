import articles from "./journal-next.json";
import sugarAdditions from "./journal-sugar-additions.json";
import type { BatchArticle } from "./journal-batch";

export const NEXT_DAILY = articles as BatchArticle[];

/** Enhance the existing guide without duplicating its URL or replacing its layout. */
export function enhanceSugarGuide(article: BatchArticle): BatchArticle {
  if (article.slug !== "/learn/no-added-sugar-meaning") return article;
  const sections = (input: BatchArticle["blocks"]) => {
    const result = new Map<string, BatchArticle["blocks"]>();
    let heading = "";
    for (const block of input) {
      if (block.t === "h2") heading = block.x;
      const group = result.get(heading) ?? [];
      group.push(block);
      result.set(heading, group);
    }
    return result;
  };
  const original = sections(article.blocks);
  const expansion = sections(sugarAdditions.blocks as BatchArticle["blocks"]);
  const blocks: BatchArticle["blocks"] = [
    { t: "p", x: "No added sugar means no sugars or foods used for sweetening were added under the EU claim conditions. It does not mean the food contains zero sugar. Naturally occurring sugars can remain, and sugar-free is a separate legal claim." },
    ...(original.get("What does “no added sugar” mean?") ?? []),
    { t: "h2", x: "Why does a no-added-sugar food still contain sugar?" },
    { t: "p", x: "Milk naturally contains lactose, while fruit contains sugars of its own. Plain yoghurt or a fruit-based food can therefore show sugars in its nutrition panel without the manufacturer adding table sugar. Read the ingredients alongside the figure." },
    { t: "h2", x: "No added sugar vs sugar-free vs low sugar" },
    { t: "table", rows: [
      ["Claim", "EU condition", "What it tells you"],
      ["No added sugar", "No added monosaccharides or disaccharides, or other foods used for sweetening", "About the recipe, not a limit on total sugars"],
      ["Sugar-free", "No more than 0.5g sugars per 100g or 100ml", "A limit on total sugars"],
      ["Low sugars", "No more than 5g per 100g for solids, or 2.5g per 100ml for liquids", "A different total-sugars threshold for foods and drinks"],
    ] },
    { t: "p", x: "Source: [EU nutrition-claim conditions](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32006R1924). A naturally sweet food can meet the recipe-based condition without meeting either total-sugars threshold." },
    ...(expansion.get("What about “zero added sugar”?") ?? []).filter((b) => b.t !== "p" || !b.x.includes("By comparison,") && !b.x.includes("A sugars-free food")),
    ...(expansion.get("Three real Irish supermarket examples") ?? []),
    ...(original.get("Can a no-added-sugar product contain sweeteners?") ?? []),
    ...(expansion.get("No-added-sugar squash: check the sweeteners") ?? []),
    { t: "h2", x: "Actual Sláinte Scores: plain yoghurt and a sweetened dairy dessert" },
    { t: "scores", key: "no-added-sugar" },
    ...(original.get("What about honey and syrup?") ?? []),
    ...(original.get("Can you calculate added sugar from the nutrition panel?") ?? []),
    ...(expansion.get("No-added-sugar cereal and bars") ?? []).filter((b) => b.t !== "scores"),
    { t: "p", x: "Rice cakes can also be plain or coated, with very different recipes. See [what the rice cake labels show](/learn/are-rice-cakes-healthy-ireland), rather than judging every pack by the same claim." },
    ...(expansion.get("Does “no added sugar” mean the food is healthier?") ?? []),
    ...(expansion.get("How can I check a “zero added sugar” claim in 20 seconds?") ?? []),
  ];
  const faq = [
    { q: "What does no added sugar mean on Irish food labels?", a: "Under EU rules, the product must contain no added monosaccharides or disaccharides, or other foods used for their sweetening properties. If sugars occur naturally, the label should indicate that it contains naturally occurring sugars." },
    { q: "Can no-added-sugar food still contain sugar?", a: "Yes. Milk contains lactose and fruit contains naturally occurring sugars. These count towards total sugars on the nutrition panel even when no sugar has been added." },
    { q: "Is no added sugar the same as sugar-free?", a: "No. No added sugar describes the recipe. Sugar-free requires no more than 0.5g total sugars per 100g or 100ml." },
    { q: "Is honey different from added sugar?", a: "Honey and syrups count as foods used for sweetening when added for that purpose. Replacing table sugar with honey is not a loophole in the no-added-sugar claim." },
    { q: "Can I calculate added sugar from total sugars?", a: "Not reliably. The standard EU nutrition panel reports total sugars, including naturally occurring sugars, and does not generally require a separate added-sugars figure." },
    ...sugarAdditions.faq.filter((item) => item.q !== "Can I calculate added sugar in cereal from the nutrition panel?"),
  ];
  return {
    ...article,
    seoTitle: "No Added Sugar Meaning: EU Labels & Irish Examples | Sláinte",
    description: "What do no added sugar and zero added sugar mean? Compare Irish supermarket labels, actual Sláinte Scores, sweeteners and EU sugar-free claim rules.",
    updated: "2026-11-03",
    blocks,
    faq,
    sources: [...new Map([...article.sources, ...sugarAdditions.sources].map((source) => [source.href, source])).values()],
    related: [...new Set([...article.related, "/learn/cereal-bars-vs-chocolate-bars-ireland", "/learn/baby-food-pouches-ireland", "/learn/are-rice-cakes-healthy-ireland", "/learn/are-bottled-smoothies-healthy-ireland"])],
  };
}