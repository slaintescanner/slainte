import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "@/services/products/productRow";
import { supabaseForUser } from "../supabase";
import { isExcludedProduct, toProductJson } from "../product";
import { productJsonSchema } from "../schemas";
import { productAnswerMarkdown, fetchAlternatives, alternativesMarkdown } from "../answer";

export default defineTool({
  name: "get_product",
  title: "Look up a product",
  description: "Read a product's ingredients, nutrition and current Sláinte Score by barcode.",
  inputSchema: {
    barcode: z.string().trim().regex(/^\d{6,14}$/, "Enter a 6 to 14 digit barcode."),
  },
  outputSchema: { product: productJsonSchema.nullable() },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ barcode }, ctx) => {
    const { data, error } = await supabaseForUser(ctx)
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("barcode", barcode)
      .maybeSingle();
    if (error) throw new ToolError("The product could not be loaded. Please try again.");

    const product = data ? rowToProduct(data as ProductRow) : null;
    const result = product && !isExcludedProduct(product) ? toProductJson(product) : null;
    const alts = result && result.score !== null ? await fetchAlternatives(barcode) : [];
    return {
      content: [
        {
          type: "text",
          text: result && product
            ? result.score === null || result.band === null
              ? `${result.name}: not enough label data to score.`
              : productAnswerMarkdown(product, { score: result.score, band: result.band, summary: result.summary }, { productUrl: true }) + alternativesMarkdown(alts)
            : "No matching product was found.",
        },
      ],
      structuredContent: { product: result },
    };
  },
});
