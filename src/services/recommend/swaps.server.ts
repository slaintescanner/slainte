/** Server-only swap lookups against the recommendation tables. */
import type { SupabaseClient } from "@supabase/supabase-js";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "@/services/products/productRow";
import type { Product } from "@/services/products/types";
import {
  ALGORITHM_VERSION,
  MAX_SWAPS,
  MIN_SCORE_GAIN,
  categorise,
  comparableShelves,
  isIrishOrUk,
  passesRules,
  profileOf,
  reasonsFor,
  reviewedSwapCautions,
  preferredSwapBarcode,
  minimumSwapGain,
  looksImported,
  northAmericanBarcode,
  sharedNameWords,
  offShelfKind,
  sameSwapKind,
  swapPriority,
  type Rule,
  type SwapCategory,
  type SwapProfile,
  type Templates,
  type Swap,
} from "./engine";
import { crispShelf } from "@/services/products/crispCategory";
import { isIrishProduct } from "@/services/products/irish";
import type { ShopId } from "@/services/products/shopPage";
import { offeredInShop, shopStock, strictThenRelaxed } from "./shopStock";
import { IRISH_PROTEIN_ORIGINAL, IRISH_PROTEIN_CANDIDATES, qualifiesIrishProteinSwap, diverseProteinSwaps } from "./irishProteinSwaps";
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

/**
 * Stored profile, or build one from the catalogue row. `save` is off for callers who are not signed in:
 * they get the same answer worked out for that request, and nothing is written for them.
 */
async function ensureProfile(db: Db, barcode: string, reviewedShelf?: SwapCategory, save = true): Promise<Stored | null> {
  const found = await db.from("recommendation_products").select(STORED).eq("barcode", barcode).maybeSingle();
  if (found.data && !reviewedShelf) {
    const stored = found.data as Stored;
    const snack = crispShelf({ name: stored.product_name, brand: stored.brand });
    const ctx = snack ? await context(db) : null;
    const shelf = ctx?.categories.find((c) => c.slug === snack && c.root === "snacks");
    if (shelf && (stored.subcategory_id !== shelf.id || stored.nutrition_profile.baseCategory !== "crisps")) {
      stored.subcategory_id = shelf.id;
      stored.category_confidence = "high";
      stored.nutrition_profile = { ...stored.nutrition_profile, baseCategory: "crisps" };
      if (save) await db.from("recommendation_products").update({
        category_id: ctx?.parentOf.get(shelf.id), subcategory_id: shelf.id,
        category_confidence: "high", nutrition_profile: stored.nutrition_profile,
      }).eq("barcode", barcode);
    }
    return stored;
  }
  const row = await db.from("products").select(PRODUCT_COLUMNS).eq("barcode", barcode).maybeSingle();
  if (!row.data) return null;
  const product = rowToProduct(row.data as unknown as ProductRow);
  const ctx = await context(db);
  const match = reviewedShelf ? { category: reviewedShelf, confidence: "high" as const } : categorise(product, ctx.categories);
  const profile = profileOf(product);
  if (!match || !profile) return null;
  if (!save) {
    return {
      id: "",
      barcode,
      product_name: product.name,
      brand: product.brand ?? null,
      image_url: product.imageUrl ?? null,
      subcategory_id: match.category.id,
      slainte_score: profile.score,
      slainte_band: profile.band,
      category_confidence: match.confidence,
      irish_available: isIrishOrUk(barcode),
      nutrition_profile: profile,
    };
  }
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

/**
 * `shop` keeps the swaps to what that in-app shop sells, for someone browsing its website.
 * `save` must be false when the caller is not signed in, so a visitor can never add shared records.
 */
export async function findSwaps(db: Db, barcode: string, limit = MAX_SWAPS, country = "IE", shop: ShopId | null = null, save = true): Promise<SwapResult> {
  if (barcode === IRISH_PROTEIN_ORIGINAL && country === "IE" && !shop) {
    const ctx = await context(db);
    const shelf = ctx.categories.find((c) => c.slug === "protein_bars" && c.root === "bars")
      ?? ctx.categories.find((c) => c.slug === "protein_bars");
    if (shelf) {
      // Refresh only this reviewed pool through the current product-page scorer.
      // Owner-reviewed moderate-protein snacks include an explicit comparison.
      const original = await ensureProfile(db, barcode, shelf, save);
      if (original?.slainte_score != null) {
        const pool = await Promise.all(IRISH_PROTEIN_CANDIDATES.map((code) => ensureProfile(db, code, shelf, save)));
        const eligible = pool.filter((c): c is Stored => c !== null
          && isIrishProduct(c) && qualifiesIrishProteinSwap(original.nutrition_profile, c.nutrition_profile, c.barcode));
        const ranked = diverseProteinSwaps(eligible.sort((a, b) => swapPriority(b, country) - swapPriority(a, country)
          || a.barcode.localeCompare(b.barcode))).slice(0, limit === MAX_SWAPS ? pool.length : limit);
        return {
          status: ranked.length ? "ok" : "no_match",
          shelf: "Protein snacks",
          original: { score: original.slainte_score, band: original.slainte_band ?? "" },
          swaps: ranked.map((c) => ({
            barcode: c.barcode, name: c.product_name, brand: c.brand, imageUrl: c.image_url,
            score: c.slainte_score ?? 0, band: c.slainte_band ?? "",
            gain: (c.slainte_score ?? 0) - original.slainte_score!,
            reasons: [
              ...(c.nutrition_profile.protein !== null && original.nutrition_profile.protein !== null
                && c.nutrition_profile.protein < original.nutrition_profile.protein * 0.8
                ? [`${c.nutrition_profile.protein.toFixed(1)} g protein per 100 g, versus ${original.nutrition_profile.protein.toFixed(1)} g in your bar`]
                : []),
              ...reasonsFor(original.nutrition_profile, c.nutrition_profile, ctx.templates),
            ],
          })),
        };
      }
    }
  }
  return rankSwaps(db, await ensureProfile(db, barcode, undefined, save), barcode, limit, country, shop, save);
}

/**
 * Swaps for a product that is not in the catalogue yet, such as a label read from a shop's
 * product page. Same shelf, scoring and ranking as findSwaps; nothing is saved.
 */
export async function findSwapsForProduct(db: Db, product: Product, limit = MAX_SWAPS, country = "IE", shop: ShopId | null = null): Promise<SwapResult> {
  const ctx = await context(db);
  const match = categorise(product, ctx.categories);
  const profile = profileOf(product);
  const original: Stored | null = match && profile
    ? {
        id: "",
        barcode: "",
        product_name: product.name,
        brand: product.brand ?? null,
        image_url: product.imageUrl ?? null,
        subcategory_id: match.category.id,
        slainte_score: profile.score,
        slainte_band: profile.band,
        category_confidence: match.confidence,
        irish_available: false,
        nutrition_profile: profile,
      }
    : null;
  return rankSwaps(db, original, "", limit, country, shop, false);
}

async function rankSwaps(db: Db, original: Stored | null, barcode: string, limit: number, country: string, shop: ShopId | null = null, save = true): Promise<SwapResult> {
  // Only offer swaps when we're sure which shelf the product is on.
  if (!original || !original.subcategory_id || original.slainte_score === null || original.category_confidence !== "high") {
    return { status: "no_shelf", shelf: null, original: null, swaps: [] };
  }
  const ctx = await context(db);
  const shelf = ctx.categories.find((c) => c.id === original.subcategory_id);
  const origProfile = original.nutrition_profile;
  // A pie on the butter shelf has no fair swap there, however sure the keyword match was.
  const reviewedPair = barcode === IRISH_PROTEIN_ORIGINAL || !!preferredSwapBarcode(barcode, original.brand);
  if (shelf && !origProfile.nonFood && !reviewedPair && offShelfKind(original.product_name, shelf)) {
    return { status: "no_shelf", shelf: null, original: null, swaps: [] };
  }
  const shelfOf = new Map(ctx.categories.map((c) => [c.id, c]));
  const rules = ctx.rules.get(original.subcategory_id) ?? [];
  const crispComparison = shelf?.slug === "crisps" || shelf?.slug === "tortilla_chips";
  const shelfIds = crispComparison
    ? ctx.categories.filter((c) => c.root === "snacks" && ["crisps", "tortilla_chips"].includes(c.slug)).map((c) => c.id)
    : shelf?.root === "personal_care"
      ? ctx.categories.filter((c) => c.root === "personal_care" && comparableShelves(shelf.slug).includes(c.slug)).map((c) => c.id)
      : [original.subcategory_id];
  const preferred = preferredSwapBarcode(barcode, original.brand);

  const seenIn = new Map<string, string | null>();
  const filterShop = async (candidates: Stored[]): Promise<Stored[]> => {
    if (!shop) return candidates;
    const ids = candidates.map((c) => c.id).filter(Boolean);
    const pages = await Promise.all(
      Array.from({ length: Math.ceil(ids.length / 100) }, (_, i) =>
        db.from("recommendation_product_retailers").select("product_id, retailer_url").eq("retailer", shop).in("product_id", ids.slice(i * 100, i * 100 + 100)),
      ),
    );
    for (const { data } of pages) {
      for (const row of (data ?? []) as { product_id: string; retailer_url: string | null }[]) seenIn.set(row.product_id, row.retailer_url);
    }
    return candidates
      .filter((c) => offeredInShop(shop, c.brand, seenIn.has(c.id), shelf?.root ?? ""))
      // A pack with a barcode from outside Ireland and Britain is rarely on an Irish shelf.
      .filter((c) => shop === "amazon" || c.irish_available || isIrishProduct(c) || seenIn.has(c.id) || shopStock(shop, c.brand) === "own");
  };

  // Strict pass first; if nothing qualifies, relax the shelf rules and
  // confidence so there is nearly always a better choice to show.
  const search = async (strict: boolean) => {
    let q = db
      .from("recommendation_products")
      .select(STORED)
      .in("subcategory_id", shelfIds)
      .gte("slainte_score", (original.slainte_score ?? 0) + (strict ? MIN_SCORE_GAIN : 1))
      .neq("barcode", barcode);
    if (strict) q = q.eq("category_confidence", "high");
    // A shop's shelf is a small part of the catalogue, so look further down the list for it.
    const { data } = await q.order("slainte_score", { ascending: false }).limit(shop ? 300 : strict ? 80 : 150);
    const seen = new Set<string>();
    return filterShop(((data ?? []) as Stored[])
      .filter((c) => c.nutrition_profile && sameSwapKind(origProfile, c.nutrition_profile, crispComparison))
      .filter((c) => {
        const own = c.subcategory_id ? shelfOf.get(c.subcategory_id) : undefined;
        return origProfile.nonFood || !own || !offShelfKind(c.product_name, own);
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
      }));
  };
  let candidates = await strictThenRelaxed(search);
  if (preferred) {
    const choice = await ensureProfile(db, preferred, undefined, save);
    // The owner has reviewed this exact pairing on the same shelf. It can
    // override legacy category labels and general nutrient filters, but never
    // the requirement for a genuinely higher score. Any tradeoff is disclosed.
    if (choice && choice.subcategory_id && shelfIds.includes(choice.subcategory_id)
      && (choice.slainte_score ?? 0) >= original.slainte_score + minimumSwapGain(barcode, choice.barcode, true, original.brand)
      && !candidates.some((c) => c.barcode === preferred)) candidates.push(...await filterShop([choice]));
  }

  const local = country === "IE" ? candidates.filter((c) => !NOT_IN_IRELAND.test(c.brand ?? "") && (c.barcode === preferred || isIrishProduct(c) || !(looksImported(c.product_name) || northAmericanBarcode(c.barcode)))) : candidates;
  if (local.length > 0) candidates = local;

  // Both search passes and any reviewed choice have already passed shop eligibility.
  const inShop = (c: Stored) => !!shop && (seenIn.has(c.id) || shopStock(shop, c.brand) === "own");

  const irishFirst = (c: Stored) => Number(!!shop && country === "IE" && isIrishProduct(c));

  const ranked = candidates
    // Closeness in kind counts for up to 12 points of ordering, well under the Irish lift.
    .map((c) => ({ c, rank: swapPriority(c, country) + 6 * sharedNameWords(original.product_name, c.product_name) }))
    // In a shop, an Irish product that qualifies leads, then what the shop is known to sell.
    .sort((a, b) => Number(b.c.barcode === preferred) - Number(a.c.barcode === preferred) || irishFirst(b.c) - irishFirst(a.c) || Number(inShop(b.c)) - Number(inShop(a.c)) || b.rank - a.rank || a.c.barcode.localeCompare(b.c.barcode))
    .slice(0, limit)
    .map(({ c }) => ({
      ...(shop ? { inShop: inShop(c), shopUrl: seenIn.get(c.id) ?? null } : {}),
      barcode: c.barcode,
      name: c.product_name,
      brand: c.brand,
      imageUrl: c.image_url,
      score: c.slainte_score ?? 0,
      band: c.slainte_band ?? "",
      gain: (c.slainte_score ?? 0) - (original.slainte_score ?? 0),
      reasons: reasonsFor(origProfile, c.nutrition_profile, ctx.templates),
      cautions: reviewedSwapCautions(barcode, c.barcode, origProfile, c.nutrition_profile),
      id: c.id,
    }));

  // Cache for later reads and the assistant; best effort only.
  if (save && ranked.length > 0 && original.id && !shop) {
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
  // The shared rule: one answer for swaps, insights and the phone app.
  const { membershipFor } = await import("@/services/membership.server");
  try {
    return (await membershipFor(db, userId)).isMember;
  } catch {
    return false;
  }
}
