import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "@/services/products/productRow";
import type { Product } from "@/services/products/types";
import { supabaseForUser } from "../supabase";
import { productScore } from "../product";
import { scanJsonSchema } from "../schemas";

export default defineTool({
  name: "list_my_scans",
  title: "List my scans",
  description: "List the connected user's own recent Sláinte scan history, with current scores.",
  inputSchema: {
    limit: z.number().int().min(1).max(50).default(20).describe("Maximum recent scans to return."),
  },
  outputSchema: { scans: z.array(scanJsonSchema) },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ limit }, ctx) => {
    const userId = ctx.getUserId();
    if (!userId) throw new ToolError("The connected account could not be identified.");

    const supabase = supabaseForUser(ctx);
    const { data: rows, error } = await supabase
      .from("scans")
      .select("id, barcode, product_name, brand, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new ToolError("Your scan history could not be loaded. Please try again.");

    const scans = rows ?? [];
    const barcodes = [...new Set(scans.map((scan) => scan.barcode))];
    const products = new Map<string, Product>();
    if (barcodes.length) {
      const { data: productRows, error: productError } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .in("barcode", barcodes);
      if (productError) throw new ToolError("The scores for your scans could not be loaded.");
      for (const row of productRows ?? []) {
        products.set(row.barcode, rowToProduct(row as ProductRow));
      }
    }

    const result = scans.map((scan) => {
      const product = products.get(scan.barcode);
      const score = product ? productScore(product) : null;
      return {
        id: scan.id,
        barcode: scan.barcode,
        name: product?.name ?? scan.product_name,
        brand: product?.brand ?? scan.brand ?? null,
        scannedAt: scan.created_at,
        score: score?.score ?? null,
        band: score?.band ?? null,
      };
    });

    return {
      content: [
        {
          type: "text",
          text: result.length
            ? result
                .map((scan) =>
                  `${scan.id} | ${scan.barcode} | ${scan.name} | ${scan.score === null ? "unscored" : `${scan.score} ${scan.band}`} | ${scan.scannedAt}`,
                )
                .join("\n")
            : "No scans were found for this account.",
        },
      ],
      structuredContent: { scans: result },
    };
  },
});
