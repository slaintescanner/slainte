/** Server-only swap lookups against the recommendation tables. */
import type { SupabaseClient } from "@supabase/supabase-js";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "@/services/products/productRow";
import {
  ALGORITHM_VERSION,
  MAX_SWAPS,
  MIN_SCORE_GAIN,
  categorise,
  isIrishOrUk,
  passesRules,
  profileOf,
  reasonsFor,
  type Rule,
  type SwapCategory,
  type SwapProfile,
  type Templates,
  type Swap,
} from "./engine";
export type { Swap } from "./engine";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any>;


type Context = {
  categories: SwapCategory[];
  parentOf: Map<string, string>;
  rules: Map<string, Rule[]>;
  templates: Templates;
  loadedAt: number;
};
let cached: Context | null = null;

async function context(db: Db): Promise<Context> {
  if (cached && Date.now() - cached.loadedAt < 10 * 60_000) return cached;
  const [cats, rules, templates] = await Promise.all([
    db.from("recommendation_categories").select("id, slug, name, parent_id, purpose, match_keyword, exclude_keyword, is_active"),
    db.from("recommendation_rules").select("category_id, metric, operator, threshold, is_active"),
    db.from("recommendation_reason_templates").select("reason_code, template, is_active"),
  ]);
  const all = cats.data ?? [];
  const byId = new Map(all.map((c) => [c.id, c]));
  const parentOf = new Map<string, string>();
  const categories: SwapCategory[] = [];
  for (const c of all) {
    if (!c.parent_id || !c.is_active) continue;
    parentOf.set(c.id, c.parent_id);
    const parent = byId.get(c.parent_id);
    categories.push({
      id: c.id,
      slug: c.slug,
      name: c.name,
      root: parent?.slug ?? "",
      purpose: parent?.purpose ?? c.purpose,
      keywords: c.match_keyword ?? [],
      excludes: c.exclude_keyword ?? [],
    });
  }
  const ruleMap = new Map<string, Rule[]>();
  for (const r of rules.data ?? []) {
    if (!r.is_active) continue;
    const list = ruleMap.get(r.category_id) ?? [];
    list.push({ metric: r.metric, operator: r.operator, threshold: Number(r.threshold) });
    ruleMap.set(r.category_id, list);
  }
  const tpl: Templates = {};
  for (const t of templates.data ?? []) if (t.is_active) tpl[t.reason_code] = t.template;
  cached = { categories, parentOf, rules: ruleMap, templates: tpl, loadedAt: Date.now() };
  return cached;
}

type Stored = {
  id: string;
  barcode: string;
  product_name: string;
  brand: string | null;
  image_url: string | null;
  subcategory_id: string | null;
  slainte_score: number | null;
  slainte_band: string | null;
  category_confidence: string;
  irish_available: boolean;
  nutrition_profile: SwapProfile;
};
const STORED = "id, barcode, product_name, brand, image_url, subcategory_id, slainte_score, slainte_band, category_confidence, irish_available, nutrition_profile";

/** Stored profile, or build and save one from the catalogue row. */
async function ensureProfile(db: Db, barcode: string): Promise<Stored | null> {
  const found = await db.from("recommendation_products").select(STORED).eq("barcode", barcode).maybeSingle();
  if (found.data) return found.data as Stored;
  const row = await db.from("products").select(PRODUCT_COLUMNS).eq("barcode", barcode).maybeSingle();
  if (!row.data) return null;
  const product = rowToProduct(row.data as unknown as ProductRow);
  const ctx = await context(db);
  const match = categorise(product, ctx.categories);
  const profile = profileOf(product);
  if (!match || !profile) return null;
  const saved = await db
    .from("recommendation_products")
    .upsert(
      {
        barcode,
        product_name: product.name,
        brand: product.brand ?? null,
        image_url: product.imageUrl ?? null,
        category_id: ctx.parentOf.get(match.category.id) ?? null,
        subcategory_id: match.category.id,
        category_confidence: match.confidence,
        irish_available: isIrishOrUk(barcode),
        availability_status: "unknown",
        slainte_score: profile.score,
        slainte_band: profile.band,
        nutrition_profile: profile,
        protein: profile.protein,
        sugar: profile.sugar,
        fibre: profile.fibre,
        saturated_fat: profile.saturatedFat,
        salt: profile.salt,
        calories: profile.calories,
        ingredient_count: profile.ingredientCount,
        additive_count: profile.additiveCount,
        artificial_sweetener_count: profile.sweetenerCount,
        data_source: product.source,
        data_confidence: match.confidence === "high" ? "high_confidence" : "medium_confidence",
        needs_verification: false,
      },
      { onConflict: "barcode" },
    )
    .select(STORED)
    .single();
  return (saved.data as Stored | null) ?? null;
}

export type SwapResult = {
  status: "ok" | "no_shelf" | "no_match";
  shelf: string | null;
  original: { score: number; band: string } | null;
  swaps: Swap[];
};

/** Own brands of shops with no Irish stores; hidden from Irish shoppers when an alternative exists. */
const NOT_IN_IRELAND = /\b(asda|sainsbury'?s?|morrisons|waitrose|co-?op|great value|kroger|walmart|carrefour|auchan|leclerc|intermarch[eé])\b/i;

/** Irish-first ranking: Irish barcodes lead in Ireland, UK barcodes lead in the UK. */
export function localBoost(barcode: string, irishOrUk: boolean, country: string): number {
  if (country === "GB") return barcode.startsWith("50") ? 30 : irishOrUk ? 10 : 0;
  return barcode.startsWith("539") ? 30 : irishOrUk ? 10 : 0;
}

export async function findSwaps(db: Db, barcode: string, limit = MAX_SWAPS, country = "IE"): Promise<SwapResult> {
  const original = await ensureProfile(db, barcode);
  // Only offer swaps when we're sure which shelf the product is on.
  if (!original || !original.subcategory_id || original.slainte_score === null || original.category_confidence !== "high") {
    return { status: "no_shelf", shelf: null, original: null, swaps: [] };
  }
  const ctx = await context(db);
  const shelf = ctx.categories.find((c) => c.id === original.subcategory_id);
  const origProfile = original.nutrition_profile;
  const rules = ctx.rules.get(original.subcategory_id) ?? [];

  // Strict pass first; if nothing qualifies, relax the shelf rules and
  // confidence so there is nearly always a better choice to show.
  const search = async (strict: boolean) => {
    let q = db
      .from("recommendation_products")
      .select(STORED)
      .eq("subcategory_id", original.subcategory_id!)
      .gte("slainte_score", (original.slainte_score ?? 0) + (strict ? MIN_SCORE_GAIN : 1))
      .neq("barcode", barcode);
    if (strict) q = q.eq("category_confidence", "high");
    const { data } = await q.order("slainte_score", { ascending: false }).limit(strict ? 80 : 150);
    const seen = new Set<string>();
    return ((data ?? []) as Stored[])
      .filter((c) => c.nutrition_profile && c.nutrition_profile.nonFood === origProfile.nonFood)
      .filter((c) => {
        const a = origProfile.baseCategory;
        const b = c.nutrition_profile.baseCategory;
        return !a || !b || a === b;
      })
      // Same kind of thing: a drink never replaces a bar, so energy density must be in range.
      .filter((c) => {
        const a = origProfile.calories;
        const b = c.nutrition_profile.calories;
        return origProfile.nonFood || a === null || b === null || a < 60 || b >= a * 0.5;
      })
      .filter((c) => !strict || passesRules(origProfile, c.nutrition_profile, rules, shelf?.purpose ?? null))
      .filter((c) => {
        const key = `${(c.brand ?? "").toLowerCase()}|${c.product_name.toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
  };
  let candidates = await search(true);
  if (candidates.length === 0) candidates = await search(false);

  const local = country === "IE" ? candidates.filter((c) => !NOT_IN_IRELAND.test(c.brand ?? "")) : candidates;
  if (local.length > 0) candidates = local;

  const ranked = candidates
    .map((c) => ({ c, rank: (c.slainte_score ?? 0) + localBoost(c.barcode, c.irish_available, country) }))
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map(({ c }) => ({
      barcode: c.barcode,
      name: c.product_name,
      brand: c.brand,
      imageUrl: c.image_url,
      score: c.slainte_score ?? 0,
      band: c.slainte_band ?? "",
      gain: (c.slainte_score ?? 0) - (original.slainte_score ?? 0),
      reasons: reasonsFor(origProfile, c.nutrition_profile, ctx.templates),
      id: c.id,
    }));

  // Cache for later reads and the assistant; best effort only.
  if (ranked.length > 0) {
    await db.from("product_recommendations").upsert(
      ranked.map((s, i) => ({
        original_product_id: original.id,
        recommended_product_id: s.id,
        rank: i + 1,
        score_delta: s.gain,
        slainte_score_delta: s.gain,
        overall_recommendation_score: s.score,
        primary_reason: s.reasons[1] ?? s.reasons[0] ?? null,
        secondary_reason: s.reasons[2] ?? null,
        tertiary_reason: s.reasons[3] ?? null,
        recommendation_confidence: "high",
        recommendation_algorithm_version: ALGORITHM_VERSION,
      })),
      { onConflict: "original_product_id,recommended_product_id,recommendation_algorithm_version" },
    );
  }

  return {
    status: ranked.length ? "ok" : "no_match",
    shelf: shelf?.name ?? null,
    original: { score: original.slainte_score, band: original.slainte_band ?? "" },
    swaps: ranked.map(({ id: _id, ...s }) => s),
  };
}

/** Admin or active subscriber, read with the service client after identity is verified. */
export async function isMemberOrAdmin(db: Db, userId: string): Promise<boolean> {
  const [role, subs] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle(),
    db.from("subscriptions").select("status, current_period_end").eq("user_id", userId),
  ]);
  if (role.data) return true;
  const now = Date.now();
  return (subs.data ?? []).some(
    (s) =>
      (["active", "trialing", "past_due"].includes(s.status) &&
        (!s.current_period_end || new Date(s.current_period_end).getTime() > now)) ||
      (s.status === "canceled" && !!s.current_period_end && new Date(s.current_period_end).getTime() > now),
  );
}
