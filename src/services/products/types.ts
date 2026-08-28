export interface Nutriments {
  energyKcal100g?: number | undefined;
  sugars100g?: number | undefined;
  saturatedFat100g?: number | undefined;
  salt100g?: number | undefined;
  fibre100g?: number | undefined;
  protein100g?: number | undefined;
  fat100g?: number | undefined;
  fruitVegetablePulse100g?: number | undefined;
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
}

export type ProductLookupResult =
  | { found: true; product: Product }
  | { found: false; reason: "not_found" }
  | { found: false; reason: "network_error" };

export interface ScanRecord {
  id: string;
  barcode: string;
  productName: string;
  brand?: string | undefined;
  imageUrl?: string | undefined;
  createdAt: string;
}

export function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, "");
}
