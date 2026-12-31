/**
 * Re-runnable: re-reads the stored category of every product filed under one category after a
 * keyword rule changes, then refreshes or removes its swap profile. A score moves only where the old category capped it.
 * Run: bun scripts/reshelve-category.ts sweets /tmp/barcodes.json [--write]. Safe to run again.
 */
import { createClient } from "@supabase/supabase-js";
import { classifyCategory } from "@/services/products/categories";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "@/services/products/productRow";
import { categorise, isIrishOrUk, profileOf, type SwapCategory } from "@/services/recommend/engine";

const from = process.argv[2];
const write = process.argv.includes("--write");
if (!from) throw new Error("Name the stored category to re-read, e.g. sweets");

const db = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_SERVICE_ROLE_KEY"]!, { auth: { persistSession: false } });

const { data: cats, error: catErr } = await db
  .from("recommendation_categories")
  .select("id, slug, name, parent_id, purpose, match_keyword, exclude_keyword, is_active");
if (catErr) throw catErr;
const byId = new Map(cats!.map((c) => [c.id, c]));
const categories: SwapCategory[] = cats!
  .filter((c) => c.parent_id && c.is_active)
  .map((c) => ({
    id: c.id, slug: c.slug, name: c.name, root: byId.get(c.parent_id!)!.slug,
    purpose: byId.get(c.parent_id!)!.purpose ?? c.purpose, keywords: c.match_keyword ?? [], excludes: c.exclude_keyword ?? [],
  }));

const PULSE = /l[eé]gum|bohnen|erbsen|\b(?:beans?|peas|lentils?|chick\s?peas?|garbanzos?|peanuts?|cashews?|almonds?|pistachios?|nuts|edamame|soya?|tofu|tempeh|hummus|houmous|falafel|dhal|bombay mix)\b/i;
const SWEET = /sour|strips|jell|cand|gum|chicle|mint|drops?\b|pastil|bonbon|lakrit|xyli|turr[oó]n|halva|nougat|chocolate|sweets\b|fudge|toffee|liquorice|licorice|marshmallow|lolli|brittle|praline|caramel|coated|yogh?urt/i;
const DRINKS = new Set(["beverages", "alcoholic_drinks", "soft_drinks", "energy_drinks", "sports_drinks"]);
const kept: string[] = [];
const viaPanel: string[] = [];
const moved = new Map<string, number>();
const scoreShifts: string[] = [];
// Paging the whole catalogue by category times out, so the barcodes come from a file:
// lovable supabase query "select barcode from products where category = 'sweets'" > /tmp/barcodes.json
const listFile = process.argv.find((arg) => arg.endsWith(".json"));
if (!listFile) throw new Error("Pass the barcode list file, e.g. /tmp/barcodes.json");
const listed = (JSON.parse(await Bun.file(listFile).text()) as { barcode: string }[]).map((row) => row.barcode);
let at = 0, seen = 0, changed = 0, profiles = 0, dropped = 0;
for (;;) {
  const chunk = listed.slice(at, at + 200);
  at += 200;
  if (chunk.length === 0) break;
  const { data, error } = await db.from("products").select(PRODUCT_COLUMNS).eq("category", from).in("barcode", chunk);
  if (error) throw error;
  if (!data?.length) continue;
  for (const raw of data as unknown as ProductRow[]) {
    seen++;
    const before = rowToProduct(raw);
    const n = before.nutriments ?? {};
    let next: string = classifyCategory({
      categoryTags: (n as { categoryTags?: string[] }).categoryTags,
      productName: before.name,
      brand: before.brand,
      source: (raw as { source?: string | null }).source,
      ingredientsText: before.ingredientsText,
      hasNutrition: before.nutriments?.energyKcal100g != null,
    }).category;
    // Words such as zero or bourbon on a tin of beans must not turn it into a drink.
    if (DRINKS.has(next)) next = "food";
    if (next === from) continue;
    // Older rows kept no source tags, so the stored category is the only record of them:
    // those move only when the name itself is plainly a pulse or a nut and not a sweet.
    const tags = (n as { categoryTags?: string[] }).categoryTags ?? [];
    // A pack with real protein and little sugar that is not named as a sweet is a meal or a pulse.
    const savoury = (n.sugars100g ?? 99) < 15 && (n.protein100g ?? 0) >= 3;
    if (tags.length === 0 && (SWEET.test(before.name) || !(PULSE.test(before.name) || savoury))) { kept.push(before.name); continue; }
    if (tags.length === 0 && !PULSE.test(before.name)) viaPanel.push(`${before.name} [${before.brand}] -> ${next}`);
    changed++;
    moved.set(next, (moved.get(next) ?? 0) + 1);
    const after = rowToProduct({ ...raw, category: next } as unknown as ProductRow);
    const a = profileOf(before)?.score ?? null;
    const b = profileOf(after)?.score ?? null;
    if (a !== b) scoreShifts.push(`${before.barcode} ${before.name}: ${a} -> ${b} (${next})`);
    if (!write) continue;
    const { error: upErr } = await db.from("products").update({ category: next }).eq("barcode", before.barcode);
    if (upErr) throw upErr;
    const match = after.brand && after.ingredientsText && after.ingredientsText.length >= 8 ? categorise(after, categories) : null;
    const profile = match ? profileOf(after) : null;
    if (!match || !profile) {
      const { count } = await db.from("recommendation_products").delete({ count: "exact" }).eq("barcode", before.barcode);
      dropped += count ?? 0;
      continue;
    }
    const { error: recErr } = await db.from("recommendation_products").upsert({
      barcode: after.barcode,
      product_name: after.name,
      brand: after.brand,
      image_url: after.imageUrl ?? null,
      category_id: byId.get(match.category.id)?.parent_id ?? null,
      subcategory_id: match.category.id,
      category_confidence: match.confidence,
      irish_available: isIrishOrUk(after.barcode),
      availability_status: "unknown",
      slainte_score: profile.score,
      slainte_band: profile.band,
      nutrition_profile: profile,
      ingredient_profile: { ingredientCount: profile.ingredientCount, additiveCount: profile.additiveCount, sweetenerCount: profile.sweetenerCount },
      protein: profile.protein, sugar: profile.sugar, fibre: profile.fibre, saturated_fat: profile.saturatedFat,
      salt: profile.salt, calories: profile.calories,
      ingredient_count: profile.ingredientCount, additive_count: profile.additiveCount,
      artificial_sweetener_count: profile.sweetenerCount,
      data_source: (raw as { source?: string | null }).source,
      data_confidence: match.confidence === "high" ? "high_confidence" : "medium_confidence",
      needs_verification: false,
    }, { onConflict: "barcode" });
    if (recErr) throw recErr;
    profiles++;
  }
}
console.log({ seen, changed, profiles, dropped, write, moved: Object.fromEntries([...moved].sort((x, y) => y[1] - x[1])) });
console.log(`score shifts: ${scoreShifts.length}`);
for (const line of scoreShifts.slice(0, 40)) console.log(line);

console.log(`left as ${from} for want of tags: ${kept.length}`);
console.log(`moved on the nutrition panel alone: ${viaPanel.length}`);
console.log(viaPanel.join(" | "));
