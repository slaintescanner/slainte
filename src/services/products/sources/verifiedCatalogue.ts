/**
 * Sláinte's own hand-verified catalogue. Some real products — imported skincare
 * in particular — are in none of the free databases, so the pack details are
 * read off the product and its published ingredient list and recorded here.
 * A public database record still wins when one appears later: this only fills
 * gaps, exactly like the other fallback sources.
 */

import type { SourceFragment } from "./usdaFoodData";

const SOURCE = "slainte_verified";

interface VerifiedRecord {
  /** Barcode as printed, digits only. */
  barcode: string;
  productName: string;
  brand: string;
  /** Ingredient list in pack order, as printed. */
  ingredientsText: string;
  /** Free text describing where the details were checked. */
  sourceUrl: string;
  quantity?: string;
  categoryTag?: string;
}

const RECORDS: VerifiedRecord[] = [
  {
    barcode: "810020171792",
    productName: "Bondi Sands Thirsty Skin Hyaluronic Acid Serum",
    brand: "Bondi Sands",
    quantity: "30 ml",
    categoryTag: "face-serums",
    ingredientsText:
      "Aqua (Water), Butylene Glycol, Sodium Hyaluronate (Hyaluronic Acid), Ethoxydiglycol, Phenoxyethanol, Hydroxyacetophenone, Glycerin, Propanediol, Lecithin, Hydrogenated Starch Hydrolysate, Erythritol, Hibiscus Sabdariffa Fruit Extract, Aphanizomenon Flos-Aquae Extract",
    sourceUrl: "https://bondisands.co.uk/products/thirsty-skin-hyalouronic-acid-serum",
  },
];

/** Barcode shapes the same pack can scan as: with or without a leading zero. */
function variants(barcode: string): Set<string> {
  const digits = barcode.replace(/\D/g, "");
  return new Set([digits, digits.replace(/^0+/, ""), digits.padStart(13, "0"), digits.padStart(14, "0")]);
}

export function lookupVerifiedCatalogue(barcode: string): SourceFragment | null {
  const wanted = variants(barcode);
  const record = RECORDS.find((entry) => {
    for (const shape of variants(entry.barcode)) {
      if (wanted.has(shape)) return true;
    }
    return false;
  });
  if (!record) return null;

  return {
    raw: {
      code: record.barcode,
      product_name: record.productName,
      brands: record.brand,
      ingredients_text: record.ingredientsText,
      nutriments: {},
      ...(record.quantity ? { quantity: record.quantity, serving_size: record.quantity } : {}),
      categories_tags: record.categoryTag ? [`en:${record.categoryTag}`] : [],
    },
    source: SOURCE,
    sourceName: "Sláinte verified pack",
    url: record.sourceUrl,
    provides: ["name", "brand", "ingredients", ...(record.quantity ? (["serving"] as const) : [])],
  };
}
