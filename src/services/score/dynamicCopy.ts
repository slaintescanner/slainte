import type { Product } from "@/services/products/types";
import type { SláinteScoreResult } from "./types";
import { makerProfile } from "@/services/products/makerProfiles";
import { isIrishProduct } from "@/services/products/irish";

/**
 * Products first added to the catalogue from this moment get a label-driven
 * one-liner and summary, and so does any older product once it is re-scanned.
 * Display only: nothing here changes a score.
 */
export const DYNAMIC_COPY_FROM = "2026-12-02T10:30:00Z";

export function usesDynamicCopy(product: Product): boolean {
  const from = Date.parse(DYNAMIC_COPY_FROM);
  // New to the catalogue, or scanned again since the engine went live.
  return [product.createdAt, product.lastScannedAt].some((t) => !!t && Date.parse(t) >= from);
}

/** Top-level label ingredients, sub-lists and percentages stripped. */
export function leadingIngredients(text: string | undefined): string[] {
  if (!text) return [];
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
    if (i === text.length || ((c === "," || c === ";") && depth === 0)) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  return parts
    .map((p) =>
      p
        .replace(/^\s*ingredients?\s*:/i, "")
        .replace(/[([].*?[)\]]/g, "")
        .replace(/\d+(?:[.,]\d+)?\s*%/g, "")
        .replace(/[*.:_]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase(),
    )
    .filter(Boolean);
}

/** Only short, plain names are printed, so a messy label never reads badly. */
const printable = (name: string) => /^[a-zà-ÿ' -]+$/i.test(name) && name.split(" ").length <= 3;

const joinList = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const g = (v: number) => `${Math.round(v * 10) / 10} g`;
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function origin(product: Product): string | null {
  return makerProfile(product.brand)?.origin ?? (isIrishProduct(product) ? "an Irish brand" : null);
}

/** A one-liner written from this product's own label, or null to fall back. */
export function dynamicOneLiner(product: Product, score: SláinteScoreResult): string | null {
  if (score.criticalFlag) return null;
  const all = leadingIngredients(product.ingredientsText);
  if (all.length === 0) return null;
  const lead = all.slice(0, 3).filter(printable);
  const n = product.nutriments;
  const additives = score.additives.length;
  const from = origin(product);
  const tail = from ? `, from ${from}` : "";

  if (all.length === 1 && lead.length === 1) return `Just ${lead[0]} and nothing else${tail}.`;
  if (score.sweetenerCount >= 2)
    return `Low sugar on the front, done with ${score.sweetenerCount} sweeteners on the back.`;
  if (num(n.sugars100g) && n.sugars100g >= 22.5)
    return `${g(n.sugars100g)} of sugar in every 100 g, so it's a treat rather than a staple.`;
  if (additives >= 3) return `${all.length} ingredients and ${additives} additives to get this one to the shelf.`;
  if (additives === 0 && all.length <= 6 && lead.length >= 2)
    return `${cap(joinList(lead))}, and not an additive in sight${tail}.`;
  return null;
}

/** A two-sentence summary of what is in it and what stands out, or null. */
export function dynamicSummary(product: Product, score: SláinteScoreResult): string | null {
  const all = leadingIngredients(product.ingredientsText);
  if (all.length === 0) return null;
  const lead = all.slice(0, 3).filter(printable);
  const additives = score.additives.length;
  const addLine = additives === 0 ? "with no additives" : `including ${additives} additive${additives === 1 ? "" : "s"}`;
  const first =
    all.length === 1 && lead.length === 1
      ? `One ingredient: ${lead[0]}, ${addLine}.`
      : lead.length >= 2
        ? `${all.length} ingredients led by ${joinList(lead)}, ${addLine}.`
        : `${all.length} ingredients, ${addLine}.`;

  const n = product.nutriments;
  const good: string[] = [];
  const watch: string[] = [];
  if (num(n.fibre100g) && n.fibre100g >= 6) good.push(`${g(n.fibre100g)} of fibre`);
  if (num(n.protein100g) && n.protein100g >= 10) good.push(`${g(n.protein100g)} of protein`);
  if (num(n.sugars100g) && n.sugars100g >= 22.5) watch.push(`${g(n.sugars100g)} of sugar`);
  if (num(n.saturatedFat100g) && n.saturatedFat100g >= 5) watch.push(`${g(n.saturatedFat100g)} of saturated fat`);
  if (num(n.salt100g) && n.salt100g >= 1.5) watch.push(`${g(n.salt100g)} of salt`);
  if (good.length === 0 && watch.length === 0 && num(n.sugars100g) && n.sugars100g < 5)
    good.push(`only ${g(n.sugars100g)} of sugar`);

  let second = "";
  if (good.length && watch.length) second = ` Per 100 g it has ${joinList(good)}, but also ${joinList(watch)}.`;
  else if (good.length) second = ` Per 100 g it has ${joinList(good)}.`;
  else if (watch.length) second = ` Watch the ${joinList(watch)} per 100 g.`;
  return first + second;
}
