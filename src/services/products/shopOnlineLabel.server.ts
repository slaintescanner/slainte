import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import type { LabelData } from "./labelData";
import { onlineLabelBrand, onlineLabelFresh, onlineLabelKey, onlineLabelNames } from "./shopOnlineLabel";
import { screenshotLabel } from "./shopScreenshots";

/**
 * A label as the shop scorer takes it, with the brand the product goes under (the shop's, else the
 * one the found page names) and whether it was searched for just now.
 */
export type OnlineLabel = { ingredients: string | null; nutriments: Record<string, number>; brand: string | null; fresh: boolean };
type FoundLabel = Pick<OnlineLabel, "ingredients" | "nutriments" | "brand">;

const INSTRUCTIONS = `You find the printed label of one retail product for Sláinte, an Irish product scanner. You are given the product's name as a shop lists it, and sometimes its brand and the shop.

Search the web and open pages until you have read the label on a real page: the maker's own site first, else a retailer or pharmacy listing for the same product, else a label database that shows the pack's own text, such as Open Food Facts or INCIDecoder. A shop's own-brand product is usually listed only by that shop and such databases, so look there. Never answer from memory, and never piece a list together from several products.

Rules:
- It must be the same product and the same variant: same brand, same range, same flavour, scent, strength or version number. A sibling product, an older formula named differently, a multipack of mixed items or a product you are unsure about is not a match: answer found false.
- ingredients: the full ingredient list exactly as the page prints it, in the page's order, including percentages and allergens in brackets. For skincare and cosmetics this is the INCI list. Do not translate, shorten, reorder or tidy it. Prefer the English list sold in Ireland or the UK.
- For food and drink a label needs its nutrition table as well: when the first page prints the ingredients only, open another page for the same product that prints the table.
- per100: the nutrition per 100 g or per 100 ml exactly as printed, for food, drink and supplements that print one. Use null for any figure the page does not print, and for everything on skincare and cosmetics. Never work a figure out from a serving, and never estimate.
- productName and brand: as the page you read names them.
- found is true only when you read the full ingredient list for this exact product on a page. Otherwise found false, with empty strings and nulls.

Reply with the JSON only.`;

const FIGURE = { type: ["number", "null"] } as const;
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["found", "productName", "brand", "ingredients", "per100"],
  properties: {
    found: { type: "boolean" },
    productName: { type: "string" },
    brand: { type: "string" },
    ingredients: { type: "string" },
    per100: {
      type: "object",
      additionalProperties: false,
      required: ["energyKcal", "fat", "saturatedFat", "carbohydrate", "sugars", "fibre", "protein", "salt"],
      properties: {
        energyKcal: FIGURE,
        fat: FIGURE,
        saturatedFat: FIGURE,
        carbohydrate: FIGURE,
        sugars: FIGURE,
        fibre: FIGURE,
        protein: FIGURE,
        salt: FIGURE,
      },
    },
  },
} as const;

type Answer = {
  found: boolean;
  productName: string;
  brand: string;
  ingredients: string;
  per100: NonNullable<LabelData["per100g"]>;
};

/** One search. The model's answer, or null when the lookup itself failed. */
async function ask(asked: { name: string; brand: string; shop: string | null }): Promise<Answer | null> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: INSTRUCTIONS,
    input: JSON.stringify({ product: asked.name, ...(asked.brand ? { brand: asked.brand } : {}), ...(asked.shop ? { shop: asked.shop } : {}) }),
    tools: [{ type: "web_search", search_context_size: "medium" }],
    reasoning: { effort: "low" },
    text: { format: { type: "json_schema", name: "product_label", schema: SCHEMA, strict: true } },
  });
  let said = "";
  let completed = false;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") said += event.delta;
    else if (event.type === "response.completed") completed = true;
  }
  return completed ? (JSON.parse(said) as Answer) : null;
}

/**
 * Asks the model to search the live web for this product's printed label. "none" when the search
 * ran and no exact match was read; null when the lookup itself failed, which is not kept. The same
 * search can come back empty once and find the label the next time, so an empty answer is asked
 * for once more before the product is kept as having no label; a label for another product is not.
 */
export async function searchLabelOnline(asked: { name: string; brand: string; shop: string | null }): Promise<FoundLabel | "none" | null> {
  try {
    let answer = await ask(asked);
    if (answer && (!answer.found || answer.ingredients.trim().length < 3)) answer = await ask(asked);
    if (!answer) return null;
    if (!answer.found || answer.ingredients.trim().length < 3) return "none";
    if (!onlineLabelNames(asked, { name: answer.productName, brand: answer.brand })) return "none";
    // Pages print allergens in styled letters ("𝐎𝐚𝐭"); the scorer reads plain ones.
    const ingredients = answer.ingredients.normalize("NFKC").slice(0, 4000);
    const label = screenshotLabel({ ingredientsText: ingredients, per100g: answer.per100 });
    return label.ingredients ? { ...label, brand: onlineLabelBrand(asked, answer.brand) } : "none";
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("[slainte] online label lookup failed", error.code, error.httpStatus, error.ids);
      return null;
    }
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}


/**
 * The label for a product by name, found on the live web. A label found is kept under the
 * product's name, so the next shopper waits for nothing and no second search is paid for; a miss
 * is kept for a day. Only the label is kept, never a score.
 */
export async function onlineLabel(
  asked: { name: string; brand: string; shop: string | null },
  /** Asked only when a search is about to be paid for: true leaves the product unsearched. */
  skip?: () => Promise<boolean>,
): Promise<OnlineLabel | null> {
  const key = onlineLabelKey(asked.name, asked.brand);
  if (!key) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const kept = await supabaseAdmin
    .from("online_labels")
    .select("found, ingredients_text, nutriments, checked_at, brand")
    .eq("name_key", key)
    .maybeSingle();
  if (kept.data) {
    if (onlineLabelFresh(kept.data.found, kept.data.checked_at, Date.now())) {
      if (!kept.data.found || !kept.data.ingredients_text) return null;
      const nutriments: Record<string, number> = {};
      if (kept.data.nutriments && typeof kept.data.nutriments === "object" && !Array.isArray(kept.data.nutriments)) {
        for (const [k, v] of Object.entries(kept.data.nutriments)) {
          if (typeof v === "number" && Number.isFinite(v) && v >= 0) nutriments[k] = v;
        }
      }
      return { ingredients: kept.data.ingredients_text, nutriments, brand: kept.data.brand, fresh: false };
    }
  }
  if (skip && (await skip())) return null;
  const found = await searchLabelOnline(asked);
  if (found === null) return null;
  const label = found === "none" ? null : found;
  const saved = await supabaseAdmin.from("online_labels").upsert(
    {
      name_key: key,
      name: asked.name.slice(0, 400),
      brand: (asked.brand || label?.brand || "").slice(0, 200) || null,
      found: label !== null,
      ingredients_text: label?.ingredients ?? null,
      nutriments: label?.nutriments ?? {},
      checked_at: new Date().toISOString(),
    },
    { onConflict: "name_key" },
  );
  if (saved.error) console.error("[slainte] online label not kept", saved.error.message);
  return label ? { ...label, fresh: true } : null;
}
