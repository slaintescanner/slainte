import { isShelfWord } from "@/services/products/shopNameMatch";
import { defineTool, ToolError } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { rowToProduct, PRODUCT_COLUMNS, type ProductRow } from "@/services/products/productRow";
import { isIrishProduct } from "@/services/products/irish";
import { palmOilHighlight } from "@/services/score/summary";
import type { Product } from "@/services/products/types";
import { supabaseForUser } from "../supabase";
import { isExcludedProduct, toProductJson } from "../product";
import { SITE_ORIGIN } from "../scoreCard";
import { ingredientsReadable } from "../answer";

const CONSTRAINTS = ["palm_oil_free", "irish_made"] as const;
type Constraint = (typeof CONSTRAINTS)[number];

type PublicSwap = { barcode: string; name: string; brand: string | null; score: number; band: string; reasons: string[]; cautions: string[] };
type PublicSwaps = { swaps?: PublicSwap[]; status?: string; shelf?: string | null; original?: { score: number; band: string } | null };

function searchTerm(value: string): string {
  return value.replace(/[%_,"().\\]/g, " ").replace(/\s+/g, " ").trim();
}

/** Label-backed constraint check; a missing label never passes a filter. */
export function meetsConstraint(product: Product, constraint: Constraint): boolean {
  if (constraint === "irish_made") return isIrishProduct(product);
  if (!ingredientsReadable(product.ingredientsText)) return false;
  return palmOilHighlight(product)?.label !== "Contains palm oil";
}

const LABEL: Record<Constraint, string> = { palm_oil_free: "palm oil free", irish_made: "Irish made" };

function title(p: { brand?: string | null | undefined; name: string }): string {
  const brand = p.brand?.trim();
  return brand && !p.name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${p.name}` : p.name;
}

const swapJson = z.object({
  barcode: z.string(), name: z.string(), brand: z.string().nullable(), score: z.number(), band: z.string(),
  pointsHigher: z.number(), reason: z.string(), cautions: z.array(z.string()), url: z.string(),
});

export default defineTool({
  name: "find_alternatives",
  title: "Find better alternatives",
  description:
    "Find up to 3 higher-scoring Sláinte swaps of the same product type for a product, by barcode or name, with optional shop and label-backed filters.",
  inputSchema: {
    barcode: z.string().trim().regex(/^\d{6,14}$/, "Enter a 6 to 14 digit barcode.").optional().describe("Barcode of the product to replace."),
    name: z.string().trim().min(2).max(80).optional().describe("Product or brand name when the barcode is unknown."),
    retailer: z.string().trim().min(2).max(40).optional().describe("Shop the user wants to buy in, e.g. SuperValu."),
    constraints: z.array(z.enum(CONSTRAINTS)).max(2).optional().describe("Filters every swap must meet."),
  },
  outputSchema: {
    status: z.enum(["ok", "choose_variant", "not_found", "no_match"]),
    original: z.object({ barcode: z.string(), name: z.string(), score: z.number().nullable(), url: z.string() }).nullable(),
    candidates: z.array(z.object({ barcode: z.string(), name: z.string(), score: z.number().nullable() })),
    swaps: z.array(swapJson),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ barcode, name, retailer, constraints }, ctx) => {
    if (!barcode && !name) throw new ToolError("Give a barcode or a product name.");
    const db = supabaseForUser(ctx);
    const empty = { original: null, candidates: [], swaps: [] };

    let product: Product | null = null;
    if (barcode) {
      const { data, error } = await db.from("products").select(PRODUCT_COLUMNS).eq("barcode", barcode).maybeSingle();
      if (error) throw new ToolError("The product could not be loaded. Please try again.");
      product = data ? rowToProduct(data as ProductRow) : null;
    } else {
      const typed = searchTerm(name!).toLowerCase().split(" ").filter((w) => w.length >= 3);
      // A name copied from a shop ends in shelf words ("Sharing Bag Crisps") no pack record carries.
      const telling = typed.filter((w) => !isShelfWord(w));
      const words = (telling.length >= 2 ? telling : typed).slice(0, 6);
      let q = db.from("products").select(PRODUCT_COLUMNS).not("score", "is", null);
      for (const w of words.length ? words : [searchTerm(name!)]) q = q.or(`name.ilike.%${w}%,brand.ilike.%${w}%`);
      const { data, error } = await q.order("name").limit(8);
      if (error) throw new ToolError("The product search could not be completed. Please try again.");
      const rows = (data ?? []).map((r) => rowToProduct(r as ProductRow)).filter((p) => /^\d{6,14}$/.test(p.barcode) && !isExcludedProduct(p));
      if (rows.length > 1) {
        const candidates = rows.map((p) => ({ barcode: p.barcode, name: title(p), score: toProductJson(p).score }));
        return {
          content: [{ type: "text", text: `Several products match "${name}". Ask the user which one they mean, then call find_alternatives with its barcode:\n` + candidates.map((c) => `- ${c.name} (barcode ${c.barcode})${c.score === null ? "" : `, ${c.score}/100`}`).join("\n") }],
          structuredContent: { status: "choose_variant" as const, ...empty, candidates },
        };
      }
      product = rows[0] ?? null;
    }
    if (!product || isExcludedProduct(product)) {
      return { content: [{ type: "text", text: "No matching Sláinte product was found, so no alternatives can be suggested." }], structuredContent: { status: "not_found" as const, ...empty } };
    }

    const json = toProductJson(product);
    const original = { barcode: product.barcode, name: title(product), score: json.score, url: `${SITE_ORIGIN}/product/${product.barcode}` };

    let body: PublicSwaps = {};
    try {
      const res = await fetch(`${SITE_ORIGIN}/api/public/swaps/${product.barcode}?limit=20`, { signal: AbortSignal.timeout(10000) });
      if (res.ok) body = (await res.json()) as PublicSwaps;
    } catch { /* treated as no verified match */ }
    let picks = Array.isArray(body.swaps) ? body.swaps : [];

    const wanted = constraints ?? [];
    if (wanted.length && picks.length) {
      const { data } = await db.from("products").select(PRODUCT_COLUMNS).in("barcode", picks.map((s) => s.barcode));
      const byCode = new Map((data ?? []).map((r) => { const p = rowToProduct(r as ProductRow); return [p.barcode, p] as const; }));
      picks = picks.filter((s) => { const p = byCode.get(s.barcode); return p ? wanted.every((c) => meetsConstraint(p, c)) : false; });
    }
    const originalScore = body.original?.score ?? json.score;
    const swaps = picks.slice(0, 3).map((s) => ({
      barcode: s.barcode, name: s.name, brand: s.brand, score: s.score, band: s.band,
      pointsHigher: s.score - (originalScore ?? s.score),
      reason: s.reasons.filter((r) => !/^Scores \d+ points? higher/i.test(r)).slice(0, 2).join("; "),
      cautions: s.cautions ?? [],
      url: `${SITE_ORIGIN}/product/${s.barcode}`,
    }));

    const head = `**[${original.name}](${original.url})** scores ${originalScore ?? "no score"}${originalScore === null ? "" : "/100"}${body.shelf ? ` (compared on the ${body.shelf} shelf)` : ""}.`;
    const filterNote = wanted.length ? ` that are ${wanted.map((c) => LABEL[c]).join(" and ")} on their verified labels` : "";
    const shopNote = retailer
      ? `\n\nSláinte has no verified stock data for ${retailer}, so availability there is not confirmed for any of these.`
      : "";
    const text = swaps.length
      ? [head, "", `**Better alternatives**${filterNote ? ` (${wanted.map((c) => LABEL[c]).join(", ")})` : ""}`, "",
          ...swaps.map((s, i) => `${i + 1}. **[${title(s)}](${s.url})** · ${s.score}/100 (${s.band}), ${s.pointsHigher} points higher${s.reason ? `  \n   ${s.reason}` : ""}${s.cautions.length ? `  \n   Trade-off: ${s.cautions.join("; ")}` : ""}`),
        ].join("\n") + shopNote
      : `${head}\n\nNo verified higher-scoring alternative of the same type was found${filterNote}. Do not suggest one that is not in Sláinte.` + shopNote;

    return {
      content: [{ type: "text", text }],
      structuredContent: { status: swaps.length ? "ok" as const : "no_match" as const, original, candidates: [], swaps },
    };
  },
});
