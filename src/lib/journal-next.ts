import articles from "./journal-next.json";
import sugarAdditions from "./journal-sugar-additions.json";
import type { BatchArticle } from "./journal-batch";

export const NEXT_DAILY = articles as BatchArticle[];

/** Enhance the existing guide without duplicating its URL or replacing its layout. */
export function enhanceSugarGuide(article: BatchArticle): BatchArticle {
  if (article.slug !== "/learn/no-added-sugar-meaning") return article;
  const insertAt = article.blocks.findIndex((b) => b.t === "h2" && b.x === "Can a no-added-sugar product contain sweeteners?");
  const blocks = [...article.blocks];
  blocks.splice(insertAt < 0 ? blocks.length : insertAt, 0, ...sugarAdditions.blocks as BatchArticle["blocks"]);
  blocks[0] = { t: "p", x: "No added sugar means no sugars or foods used for sweetening were added under the EU claim conditions. It does not mean zero total sugar. Naturally occurring sugars can remain, and sugar-free is a separate legal claim." };
  return {
    ...article,
    updated: "2026-11-03",
    blocks,
    faq: [...article.faq, ...sugarAdditions.faq],
    sources: [...article.sources, ...sugarAdditions.sources],
    related: [...article.related, "/learn/baby-food-pouches-ireland", "/learn/are-bottled-smoothies-healthy-ireland"],
  };
}