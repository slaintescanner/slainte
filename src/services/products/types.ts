export interface Nutriments {
  energyKcal100g?: number;
  sugars100g?: number;
  saturatedFat100g?: number;
  salt100g?: number;
  fibre100g?: number;
  protein100g?: number;
  /** Non nutrient labels kept alongside, for example organic certification. */
  labels?: string[];
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  category?: string;
  ingredientsText?: string;
  additives: string[];
  novaGroup?: number;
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
  brand?: string;
  imageUrl?: string;
  createdAt: string;
}

export function normalizeBarcode(value: string): string {
  return value.replace(/\D/g, "");
}
