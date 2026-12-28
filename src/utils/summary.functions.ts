import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Signed-in only: writes and saves the product's summary the first time it is
 * needed. Visitors see a saved line but never trigger the writer.
 */
export const writeProductSummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ barcode: z.string().trim().min(6).max(90) }).parse(input))
  .handler(async ({ data }): Promise<{ summary: string | null }> => {
    if (!/^(?:\d{6,14}|label-[a-z0-9-]{3,80})$/.test(data.barcode)) return { summary: null };
    const { ensureProductSummary } = await import("@/services/products/productSummary.server");
    return { summary: await ensureProductSummary(data.barcode) };
  });
