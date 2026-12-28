import type { ScoreBand } from "@/services/score/types";

export interface Nutriments {

  energyKcal100g?: number | undefined;
  sugars100g?: number | undefined;
  saturatedFat100g?: number | undefined;
  salt100g?: number | undefined;
  fibre100g?: number | undefined;
  /** True when fibre was estimated from the recipe, not printed on the pack. */
  fibre100gEstimated?: boolean | undefined;
  protein100g?: number | undefined;
  fat100g?: number | undefined;
  /** Total carbohydrate as printed on the pack. Shown only, never scored. */
  carbohydrates100g?: number | undefined;
  fruitVegetablePulse100g?: number | undefined;
  /** Serving as printed on the pack, e.g. "1 bar (55 g)". Shown only, never scored. */
  servingSize?: string | undefined;
  /** Non nutrient labels kept alongside, for example organic certification. */
  labels?: string[] | undefined;
  /** Raw category tags from the source, used for category specific scoring. */
  categoryTags?: string[] | undefined;
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand?: string | undefined;
  imageUrl?: string | undefined;
  category?: string | undefined;
  ingredientsText?: string | undefined;
  additives: string[];
  novaGroup?: number | undefined;
  nutriments: Nutriments;
  organic: boolean;
  source: string;
  /** When the product first entered the catalogue, when known. */
  createdAt?: string | undefined;
  lastScannedAt?: string | undefined;
  /** The summary written once from this label, and the fingerprint of the facts it was written from. */
  savedSummary?: string | undefined;
  savedSummaryKey?: string | undefined;
  /**
   * Reasons a nutrition figure from the source was judged impossible and left
   * out. Present only when something was suppressed.
   */
  dataWarnings?: string[] | undefined;
}

/** Allergen line as declared by the source, never inferred by Sláinte. */
export interface AllergenDeclaration {
  allergen: string;
  status: "contains" | "may_contain" | "traces" | "unknown";
}

/**
 * Provenance and completeness for a product record. This describes the data,
 * not the food, and is shown separately from the Sláinte Score.
 */
export interface ProductDataLayer {
  qualityScore: number;
  completeness: "complete" | "good" | "partial" | "limited" | "insufficient";
  completenessLabel: string;
  missing: string[];
  allergens: AllergenDeclaration[];
  nuraCategory: string;
  categoryConfidence: string;
  ingredientsCount: number;
  additivesCount: number;
  sourceName: string;
  sourceUrl?: string | undefined;
  sourceLastUpdated?: string | undefined;
  sourceLicense?: string | undefined;
  servingSize?: string | undefined;
  /** Which source supplied each field group, for records merged from several sources. */
  fieldSources?: Record<string, string> | undefined;
  /** Display names of every source that contributed to this record. */
  sourceNames?: string[] | undefined;
}

export type ProductLookupResult =
  | { found: true; product: Product; dataLayer?: ProductDataLayer | undefined }
  | { found: false; reason: "not_found" }
  | { found: false; reason: "network_error" };


export interface ScanRecord {
  id: string;
  barcode: string;
  productName: string;
  brand?: string | undefined;
  imageUrl?: string | undefined;
  createdAt: string;
  /** Sláinte Score, absent when the record has no nutrition to score. */
  score?: number | undefined;
  band?: ScoreBand | undefined;
  /** One-line verdict for this exact product, absent when it could not be scored. */
  oneLiner?: string | undefined;
}


export function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, "");
}
