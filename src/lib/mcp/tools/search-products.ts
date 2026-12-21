import { isShelfWord } from "@/services/products/shopNameMatch";
import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "@/services/products/productRow";
import { supabaseForUser } from "../supabase";
import { isExcludedProduct, toProductJson } from "../product";
import { productJsonSchema } from "../schemas";
import { productAnswerMarkdown } from "../answer";

function searchTerm(value: string): string {
  return value.replace(/[%_,"().\\]/g, " ").replace(/\s+/g, " ").trim();
}

const STOP_WORDS = new Set(["with", "and", "the", "for", "pairs", "pack", "infused"]);

export default defineTool({
  name: "search_products",
  title: "Search products",
  description: "Search the Sláinte catalogue by product or brand name and return matching scores.",
  inputSchema: {
    query: z.string().trim().min(2).max(80).describe("Product or brand name to find."),
    limit: z.number().int().min(1).max(20).default(10).describe("Maximum matches to return."),
  },
  outputSchema: { products: z.array(productJsonSchema) },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, limit }, ctx) => {
    const term = searchTerm(query);
    if (term.length < 2) throw new ToolError("Enter at least two letters or numbers to search.");

    // Match every meaningful word in name or brand, so "Dr. Wellness Collagen Under Eye Masks"
    // finds a row named "UNDER EYE MASKS COLLAGEN" by brand "Dr. Wellness".
    const typed = [...new Set(term.toLowerCase().split(" ").filter((w) => w.length >= 3 && !STOP_WORDS.has(w)))];
    // A name copied from a shop ends in shelf words ("Sharing Bag Crisps") no pack record carries.
    const telling = typed.filter((w) => !isShelfWord(w));
    const words = telling.length >= 2 ? telling : typed;
    const run = async (parts: string[]) => {
      let q = supabaseForUser(ctx).from("products").select(PRODUCT_COLUMNS);
      for (const w of parts) q = q.or(`name.ilike.%${w}%,brand.ilike.%${w}%`);
      return q.order("name", { ascending: true }).limit(limit);
    };
    let { data, error } = await run(words.length ? words.slice(0, 6) : [term]);
    if (!error && !(data ?? []).length && words.length > 3) {
      ({ data, error } = await run([...words].sort((a, b) => b.length - a.length).slice(0, 3)));
    }
    if (error) throw new ToolError("The product search could not be completed. Please try again.");

    const rows = (data ?? [])
      .map((row) => rowToProduct(row as ProductRow))
      .filter((product) => !isExcludedProduct(product));
    const products = rows.map(toProductJson);
    const bestIndex = products.findIndex((p) => p.score !== null);
    const best = bestIndex >= 0 ? products[bestIndex]! : null;
    const answer =
      best && best.score !== null && best.band !== null
        ? productAnswerMarkdown(rows[bestIndex]!, { score: best.score, band: best.band, summary: best.summary }, { productUrl: true })
        : "";
    const others = products.filter((_, i) => i !== bestIndex);
    return {
      content: [
        {
          type: "text",
          text: products.length
            ? [
                answer,
                others.length ? "Other matches:\n" + others
                .map((product) =>
                  `${product.barcode}: ${product.name}${product.brand ? ` by ${product.brand}` : ""} | ${product.score === null ? "unscored" : `${product.score} ${product.band}`}`,
                )
                .join("\n") : "",
              ].filter(Boolean).join("\n\n")
            : "No matching products were found.",
        },
      ],
      structuredContent: { products },
    };
  },
});
