import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { mapOffProduct } from "@/services/products/openFoodFactsAdapter";
import { isIrishProduct } from "@/services/products/irish";
import { supabaseForUser } from "../supabase";
import { isExcludedProduct, productScore } from "../product";
import { productAnswerMarkdown } from "../answer";

const grams = z.number().min(0).max(100);

export default defineTool({
  name: "score_product",
  title: "Score a product from its label",
  description:
    "Calculate the Sláinte Score from a pack label, no barcode needed. Works for food, skincare and personal care (ingredients only, leave nutrition out) and supplements (capsules, tablets, gummies, powders; ingredients plus any nutrition shown). The label is also queued for review so the product can join the catalogue when someone scans it.",
  inputSchema: {
    name: z.string().trim().min(2).max(160).describe("Product name as printed on the pack."),
    brand: z.string().trim().min(1).max(80).describe("Brand on the pack."),
    category: z.string().trim().max(80).optional().describe("Product type, e.g. protein balls, crisps, yogurt, eye mask, serum, capsules. Always set it for skincare and supplements."),
    ingredients: z.string().trim().min(3).max(4000).describe("Full ingredient list exactly as printed."),
    energyKcal: z.number().min(0).max(900).optional().describe("Energy in kcal per 100 g or 100 ml."),
    fat: grams.optional().describe("Fat g per 100 g."),
    saturatedFat: grams.optional().describe("Saturates g per 100 g."),
    carbohydrates: grams.optional().describe("Carbohydrate g per 100 g."),
    sugars: grams.optional().describe("Sugars g per 100 g."),
    fibre: grams.optional().describe("Fibre g per 100 g, if declared."),
    protein: grams.optional().describe("Protein g per 100 g."),
    salt: z.number().min(0).max(100).optional().describe("Salt g per 100 g."),
    servingSize: z.string().trim().max(60).optional().describe("Serving size as printed on the pack, e.g. '2 slices (67 g)'."),
    estimated: z.boolean().optional().describe("True when sugars, saturates or salt were estimated from the ingredients because the seller (e.g. a meal-prep website) does not publish them. Estimated scores are shown as estimates and never queued for the catalogue."),
    sourceUrl: z.string().url().max(500).optional().describe("Link to the brand's product page, if known."),
  },
  outputSchema: {
    score: z.number().nullable(),
    band: z.enum(["Excellent", "Good", "Poor", "Bad"]).nullable(),
    summary: z.string().nullable(),
    irish: z.boolean(),
    queuedForReview: z.boolean(),
    estimated: z.boolean(),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  handler: async (a, ctx) => {
    if (!ctx.isAuthenticated()) throw new ToolError("Please sign in to Sláinte first.");
    const entries: [string, number | undefined][] = [
      ["energy-kcal_100g", a.energyKcal],
      ["fat_100g", a.fat],
      ["saturated-fat_100g", a.saturatedFat],
      ["carbohydrates_100g", a.carbohydrates],
      ["sugars_100g", a.sugars],
      ["proteins_100g", a.protein],
      ["salt_100g", a.salt],
      ["fiber_100g", a.fibre],
    ];
    const nutriments: Record<string, number> = Object.fromEntries(
      entries.filter((e): e is [string, number] => e[1] !== undefined),
    );
    const raw = {
      code: "0000000000000",
      product_name: a.name,
      brands: a.brand,
      categories: a.category ?? "",
      ingredients_text: a.ingredients,
      nutriments,
      ...(a.servingSize ? { serving_size: a.servingSize } : {}),
    };
    const product = mapOffProduct("0000000000000", raw as never);
    if (!product || isExcludedProduct(product)) throw new ToolError("Sláinte does not score pet food or this kind of product.");
    const result = productScore(product);
    const irish = isIrishProduct(product);

    let queued = false;
    if (result && !a.estimated) {
      const { error } = await supabaseForUser(ctx).from("staged_products").insert({
        brand: a.brand,
        product_name: a.name,
        category: a.category ?? null,
        ingredients_text: a.ingredients,
        nutriments,
        source_url: a.sourceUrl ?? null,
        submitted_by: ctx.getUserId() ?? null,
        submission_source: "assistant",
        reviewed: false,
      });
      if (error) console.error("[mcp] staging failed", error.message);
      queued = !error;
    }

    const text = result
      ? productAnswerMarkdown(product, result, { estimated: a.estimated })
      : "Not enough label data to score this product. Food needs the per 100 g nutrition panel; skincare and supplements need the full ingredient list.";
    return {
      content: [{ type: "text", text }],
      structuredContent: {
        score: result?.score ?? null,
        band: result?.band ?? null,
        summary: result?.summary ?? null,
        irish,
        queuedForReview: queued,
        estimated: a.estimated ?? false,
      },
    };
  },
});
