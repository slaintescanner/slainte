import type { Product } from "@/services/products/types";

/**
 * Licensed medicines and medical devices are never scored: their actives are
 * there on purpose, so an ingredient-quality score would mislead.
 */
const MEDICINE_NAME =
  /\b(salonpas|deep heat|deep freeze|voltarol|nurofen|panadol|solpadeine|sterimar|nizoral|difflam|strepsils|lemsip|gaviscon|rennie|canesten|daktarin|anusol|otrivine|sudafed|piriton|zirtek|melatonin|pain relief patch|medicated plaster|nasal spray)\b/i;
const MEDICINE_ACTIVE = /\bactive ingredients?\b[\s\S]{0,200}\b(methyl salicylate|ibuprofen|diclofenac|paracetamol|lidocaine|ketoconazole|clotrimazole|xylometazoline|loratadine|cetirizine)\b/i;

export function isMedicineProduct(product: Product): boolean {
  const name = `${product.name ?? ""} ${product.brand ?? ""}`;
  if (MEDICINE_NAME.test(name)) return true;
  return MEDICINE_ACTIVE.test(product.ingredientsText ?? "");
}
