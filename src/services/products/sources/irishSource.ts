/**
 * Sláinte's own Irish catalogue, read from the pack in Ireland. It is the first
 * stop for a scan because Irish own-label records in the open databases are
 * usually thin: a bare name with no brand, no store and no ingredients.
 */

import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { SourceFragment } from "./usdaFoodData";

const SOURCE = "nura_irish";

function client() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

/** Barcode variants: some Irish packs scan with a leading zero, some without. */
function variants(barcode: string): string[] {
  const digits = barcode.replace(/\D/g, "");
  const set = new Set([digits, digits.replace(/^0+/, ""), digits.padStart(13, "0")]);
  return [...set].filter(Boolean);
}

export async function lookupIrishCatalogue(barcode: string): Promise<SourceFragment | null> {
  const supabase = client();
  const { data, error } = await supabase
    .from("nura_irish_products")
    .select("*")
    .in("barcode", variants(barcode))
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  const nutriments: Record<string, number> = {};
  const put = (key: string, value: number | null) => {
    if (typeof value === "number" && Number.isFinite(value)) nutriments[key] = value;
  };
  put("energy-kcal_100g", data.energy_kcal_100g);
  put("fat_100g", data.fat_g_100g);
  put("saturated-fat_100g", data.saturated_fat_g_100g);
  put("carbohydrates_100g", data.carbohydrate_g_100g);
  put("sugars_100g", data.sugars_g_100g);
  put("fiber_100g", data.fibre_g_100g);
  put("proteins_100g", data.protein_g_100g);
  put("salt_100g", data.salt_g_100g);

  const provides: SourceFragment["provides"] = ["name"];
  if (data.brand) provides.push("brand");
  if (data.ingredients_text) provides.push("ingredients");
  if (Object.keys(nutriments).length > 0) provides.push("nutrition");
  if (data.quantity) provides.push("serving");

  return {
    raw: {
      code: data.barcode,
      product_name: data.product_name,
      brands: data.brand ?? undefined,
      ingredients_text: data.ingredients_text ?? undefined,
      nutriments,
      quantity: data.quantity ?? undefined,
      serving_size: data.quantity ?? undefined,
      categories_tags: data.category ? [`en:${data.category}`] : [],
      countries_tags: ["en:ireland"],
      nura_retailer: data.retailer ?? undefined,
    },
    source: SOURCE,
    sourceName: "Sláinte Irish catalogue",
    url: `https://nurascan.lovable.app/product/${data.barcode}`,
    provides,
  };
}
