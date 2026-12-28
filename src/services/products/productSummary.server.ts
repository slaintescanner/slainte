import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { isCosmeticProduct } from "@/services/score/cosmeticScore";
import { isSupplementProduct } from "@/services/score/supplementScore";
import { isMedicineProduct } from "@/services/score/medicine";
import { summaryFor } from "@/services/score/productSummary";
import { summaryFacts, summaryKey, tidySummary } from "@/services/score/summaryFacts";

const INSTRUCTIONS = `You write the one sentence shown under a product's score in Sláinte, an Irish food scanner app. Tell a shopper exactly what the product is and why it scored the way it did.

Rules:
- One sentence of 12 to 28 words in plain, everyday English as spoken in Ireland. No slang, jokes, slogans, advice or health claims.
- Open with what the product is and, when it is not obvious, how it is used.
- Then give the plain reasons behind the verdict: what it is mostly made of, and whatever matters most among palm fat, added sugar, sweeteners, the number of additives, salt, saturated fat, fibre, protein, or a short clean ingredient list.
- Describe groups of ingredients in plain words (thickeners, sweeteners, vegetable oils). Never list more than three ingredient names.
- Use only the facts given. Never mention an ingredient, origin, maker, benefit or risk that is not in them.
- Do not state the score, the verdict wording or the brand. Counts such as "4 additives" are fine, and at most one figure with a unit.
- Use commas, never dashes, semicolons, brackets or quotation marks.

The voice to match: Instant gravy granules you mix with boiling water, made mostly of thickeners, uses palm fat, and has 4 additives.

Reply with the sentence only.`;

/** Writes the sentence from label facts. Null when the writer is unavailable or returns something unusable. */
export async function writeSummary(facts: ReturnType<typeof summaryFacts>): Promise<string | null> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: INSTRUCTIONS,
      input: JSON.stringify(facts),
      reasoning: { effort: "low" },
    });
    let said = "";
    let completed = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") said += event.delta;
      else if (event.type === "response.completed") completed = true;
    }
    return completed ? tidySummary(said) : null;
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("[slainte] summary writer failed", error.code, error.httpStatus, error.ids);
      return null;
    }
    throw error;
  }
}

/**
 * The summary for a scored food, written once from its label and saved on the
 * product. Later reads reuse the saved line until the label facts change.
 */
export async function ensureProductSummary(barcode: string): Promise<string | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.from("products").select(PRODUCT_COLUMNS).eq("barcode", barcode).maybeSingle();
  if (!data) return null;
  const product = rowToProduct(data as unknown as ProductRow);
  // Only scored foods get a written line; care products and supplements keep their own.
  if (isMedicineProduct(product) || isCosmeticProduct(product) || isSupplementProduct(product)) return null;
  if (!meetsFoodMinimumData(product) || !product.ingredientsText?.trim()) return null;
  const score = calculateFoodScore(product);
  const existing = summaryFor(product, score);
  if (existing) return existing;

  const summary = await writeSummary(summaryFacts(product, score));
  if (!summary) return null;
  const saved = await supabaseAdmin
    .from("products")
    .update({ summary, summary_key: summaryKey(product, score) })
    .eq("barcode", barcode);
  if (saved.error) console.error("[slainte] summary not saved", saved.error.message);
  return summary;
}
