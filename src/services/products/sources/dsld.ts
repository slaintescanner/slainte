/**
 * NIH Dietary Supplement Label Database. Supplements are usually absent from
 * the open food database, so this fills the ingredient panel and serving size
 * for vitamins, minerals and other supplement labels.
 */

import type { SourceFragment } from "./usdaFoodData";

const BASE = "https://api.ods.od.nih.gov/dsld/v9";

/** DSLD stores the UPC with the retail spacing, for example "0 74312 76274 1". */
function spacedUpcVariants(barcode: string): string[] {
  const digits = barcode.replace(/\D/g, "");
  const upc = digits.length === 13 && digits.startsWith("0") ? digits.slice(1) : digits;
  const out: string[] = [];
  if (upc.length === 12) out.push(`${upc[0]} ${upc.slice(1, 6)} ${upc.slice(6, 11)} ${upc[11]}`);
  if (upc.length === 11) out.push(`0 ${upc.slice(0, 5)} ${upc.slice(5, 10)} ${upc[10]}`);
  return out;
}

interface DsldHit {
  _id?: string;
  _source?: { brandName?: string; fullName?: string; offMarket?: number };
}

interface DsldLabel {
  id?: number;
  fullName?: string;
  brandName?: string;
  otheringredients?: { text?: string };
  ingredientRows?: Array<{ name?: string; quantity?: Array<{ quantity?: number; unit?: string }> }>;
  servingSizes?: Array<{ minQuantity?: number; maxQuantity?: number; unit?: string }>;
  entryDate?: string;
}

function ingredientText(label: DsldLabel): string | null {
  const rows = (label.ingredientRows ?? [])
    .map((row) => {
      const name = (row.name ?? "").trim();
      if (!name) return "";
      const amount = row.quantity?.[0];
      return amount?.quantity ? `${name} ${amount.quantity}${amount.unit ?? ""}` : name;
    })
    .filter(Boolean);

  const other = (label.otheringredients?.text ?? "").trim();
  const parts = [rows.join(", "), other].filter(Boolean);
  return parts.length ? parts.join(", ") : null;
}

export async function lookupDsld(barcode: string): Promise<SourceFragment | null> {
  for (const upc of spacedUpcVariants(barcode)) {
    let hits: DsldHit[] = [];
    try {
      const search = await fetch(
        `${BASE}/search-filter?size=5&q=${encodeURIComponent(`"${upc}"`)}`,
        { headers: { Accept: "application/json" } },
      );
      if (!search.ok) continue;
      hits = ((await search.json()) as { hits?: DsldHit[] }).hits ?? [];
    } catch {
      continue;
    }

    const best = hits.find((hit) => hit._source?.offMarket !== 1) ?? hits[0];
    if (!best?._id) continue;

    let label: DsldLabel;
    try {
      const detail = await fetch(`${BASE}/label/${encodeURIComponent(best._id)}`, {
        headers: { Accept: "application/json" },
      });
      if (!detail.ok) continue;
      label = (await detail.json()) as DsldLabel;
    } catch {
      continue;
    }

    const ingredients = ingredientText(label);
    const serving = label.servingSizes?.[0];
    const provides: SourceFragment["provides"] = [];
    if (label.fullName) provides.push("name");
    if (label.brandName) provides.push("brand");
    if (ingredients) provides.push("ingredients");
    if (serving?.minQuantity) provides.push("serving");
    if (provides.length === 0) continue;

    return {
      raw: {
        code: barcode,
        product_name: label.fullName ?? null,
        brands: label.brandName ?? null,
        ingredients_text: ingredients,
        nutriments: {},
        serving_size: serving?.minQuantity
          ? `${serving.minQuantity} ${serving.unit ?? ""}`.trim()
          : null,
        categories_tags: ["en:dietary supplements"],
      },
      source: "nih_dsld",
      sourceName: "NIH Dietary Supplement Label Database",
      url: `https://dsld.od.nih.gov/label/${best._id}`,
      provides,
    };
  }

  return null;
}
