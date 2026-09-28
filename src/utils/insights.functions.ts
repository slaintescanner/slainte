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
    const scored = unique.filter((s): s is typeof s & { score: number } => typeof s.score === "number");

    const bandCounts = new Map<string, number>();
    for (const s of scored) {
      const band = bandFor(s.score).band;
      bandCounts.set(band, (bandCounts.get(band) ?? 0) + 1);
    }

    const categoryCounts = new Map<string, number>();
    if (unique.length) {
      const { data: products } = await supabase
        .from("products")
        .select("barcode, category")
        .in("barcode", unique.map((s) => s.barcode).slice(0, 300));
      for (const p of products ?? []) {
        if (!p.category) continue;
        categoryCounts.set(p.category, (categoryCounts.get(p.category) ?? 0) + 1);
      }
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
