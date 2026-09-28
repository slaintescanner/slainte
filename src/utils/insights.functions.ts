import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { bandFor } from "@/services/score/thresholds";

export type ScanInsights = {
  total: number;
  scored: number;
  average: number | null;
  bands: { band: string; count: number }[];
  categories: { category: string; count: number }[];
  lowest: { barcode: string; name: string; brand: string | null; score: number }[];
};

/** Aggregates the signed-in member's own scan history. Members only. */
export const getScanInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ScanInsights> => {
    const { supabase, userId } = context;
    // Own-row reads under RLS: no security-definer calls needed.
    const [{ data: adminRow }, { data: subs }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle(),
      supabase.from("subscriptions").select("status, current_period_end").eq("user_id", userId),
    ]);
    const now = Date.now();
    const subscribed = (subs ?? []).some(
      (s) =>
        (["active", "trialing", "past_due"].includes(s.status) &&
          (!s.current_period_end || new Date(s.current_period_end).getTime() > now)) ||
        (s.status === "canceled" && s.current_period_end && new Date(s.current_period_end).getTime() > now),
    );
    if (!adminRow && !subscribed) throw new Response("Members only", { status: 403 });
export const getScanInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ScanInsights> => {
    const { supabase, userId } = context;
    const [{ data: live }, { data: sandbox }, { data: admin }] = await Promise.all([
      supabase.rpc("has_active_subscription", { user_uuid: userId, check_env: "live" }),
      supabase.rpc("has_active_subscription", { user_uuid: userId, check_env: "sandbox" }),
      supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
    ]);
    if (!live && !sandbox && !admin) throw new Response("Members only", { status: 403 });

    const { data: scans, error } = await supabase
      .from("scans")
      .select("barcode, product_name, brand, score, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error(error.message);

    // One entry per product, latest scan wins.
    const seen = new Map<string, NonNullable<typeof scans>[number]>();
    for (const scan of scans ?? []) if (!seen.has(scan.barcode)) seen.set(scan.barcode, scan);
    const unique = [...seen.values()];
    // Work out scores the same way the history list does; stored scores are often empty.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { PRODUCT_COLUMNS, rowToProduct } = await import("@/services/products/products.functions");
    const { calculateFoodScore } = await import("@/services/score/foodScore");
    const { calculateCosmeticScore, isCosmeticProduct } = await import("@/services/score/cosmeticScore");
    const productRows: { barcode: string; category: string | null }[] = [];
    const liveScores = new Map<string, number>();
    const codes = unique.map((s) => s.barcode);
    for (let i = 0; i < codes.length; i += 150) {
      const { data: rows } = await supabaseAdmin.from("products").select(PRODUCT_COLUMNS).in("barcode", codes.slice(i, i + 150));
      for (const row of rows ?? []) {
        productRows.push({ barcode: row.barcode, category: row.category });
        const product = rowToProduct(row as Parameters<typeof rowToProduct>[0]);
        const n = product.nutriments;
        const hasNutrition =
          n !== undefined &&
          [n.energyKcal100g, n.sugars100g, n.saturatedFat100g, n.salt100g].some((v) => typeof v === "number");
        const result = isCosmeticProduct(product)
          ? calculateCosmeticScore(product)
          : hasNutrition
            ? calculateFoodScore(product)
            : null;
        if (result && typeof result.score === "number") liveScores.set(row.barcode, result.score);
      }
    }
    const withScores = unique.map((s) => ({ ...s, score: liveScores.get(s.barcode) ?? s.score }));
    const scored = withScores.filter((s): s is typeof s & { score: number } => typeof s.score === "number");

    const bandCounts = new Map<string, number>();
    for (const s of scored) {
      const band = bandFor(s.score).band;
      bandCounts.set(band, (bandCounts.get(band) ?? 0) + 1);
    }

    const categoryCounts = new Map<string, number>();
    for (const p of productRows) {
      if (!p.category) continue;
      categoryCounts.set(p.category, (categoryCounts.get(p.category) ?? 0) + 1);
    }

    return {
      total: unique.length,
      scored: scored.length,
      average: scored.length
        ? Math.round(scored.reduce((sum, s) => sum + s.score, 0) / scored.length)
        : null,
      bands: ["Excellent", "Good", "Poor", "Bad"].map((band) => ({ band, count: bandCounts.get(band) ?? 0 })),
      categories: [...categoryCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([category, count]) => ({ category: category.replace(/_/g, " "), count })),
      lowest: [...scored]
        .sort((a, b) => a.score - b.score)
        .slice(0, 5)
        .map((s) => ({ barcode: s.barcode, name: s.product_name, brand: s.brand, score: s.score })),
    };
  });
