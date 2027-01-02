/**
 * Identify a product from a photo of the front of the pack, for barcodes no
 * database carries. Sláinte reads the brand and product name off the photo,
 * searches the open food databases by name, and then the open web. Only a real
 * ingredient list counts as a find — nothing is invented.
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeBarcode, type Product } from "./types";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import { hasLabelData, isProtectedSource } from "./protectedSources";
import { isPetFood } from "./petFood";

const VISION_MODEL = "openai/gpt-6-astra";

const identifySchema = z.object({
  barcode: z
    .string()
    .trim()
    .transform((value) => value.replace(/\D/g, ""))
    .refine((value) => value.length >= 6 && value.length <= 14, "Barcode must be 6 to 14 digits"),
  /** Data URL of the front-of-pack photo. */
  image: z.string().startsWith("data:image/").max(8_000_000, "That photo is too large. Try again a little further back."),
});

const frontSchema = z.object({
  brand: z.string().trim().max(120).optional().nullable(),
  productName: z.string().trim().max(160).optional().nullable(),
  sizeText: z.string().trim().max(60).optional().nullable(),
  kind: z.string().trim().max(60).optional().nullable(),
  confidence: z.number().min(0).max(1).optional().nullable(),
});

const FRONT_PROMPT = `You read the front of food, drink, supplement and personal care packs.
Return only what is printed on the front of this pack: the brand, the product name as written, the pack size if shown, and what kind of product it is (for example "crisps", "body wash", "vitamin D tablets").
Do not guess a brand or product that is not printed. Use null when it is not legible.
Set confidence between 0 and 1 for how clearly you can read the brand and product name.
Reply with JSON only, no prose: {"brand":string|null,"productName":string|null,"sizeText":string|null,"kind":string|null,"confidence":number}`;

function parseJsonBlock(content: string): unknown {
  const trimmed = content.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("Could not read that photo.");
  return JSON.parse(trimmed.slice(start, end + 1));
}

export interface IdentifyFound {
  ok: true;
  product: Product;
  /** Where the details came from, in plain language. */
  sourceName: string;
  sourceUrl?: string | undefined;
  /** What was read off the front of the pack, so the person can sanity check it. */
  readAs: string;
}

/** What the front photo told us even when no label was found anywhere. */
export interface FrontRead {
  productName: string;
  brand?: string | undefined;
  imageUrl?: string | undefined;
}

export type IdentifyResult =
  | IdentifyFound
  | { ok: false; message: string; readAs?: string | undefined; front?: FrontRead | undefined };

function nutrimentsFromPer100(per100: Record<string, number | null | undefined> | undefined) {
  const out: Record<string, number> = {};
  const put = (key: string, value: number | null | undefined) => {
    if (typeof value === "number" && Number.isFinite(value)) out[key] = value;
  };
  const source = per100 ?? {};
  put("energy-kcal_100g", source["energyKcal"]);
  put("fat_100g", source["fat"]);
  put("saturated-fat_100g", source["saturatedFat"]);
  put("carbohydrates_100g", source["carbohydrate"]);
  put("sugars_100g", source["sugars"]);
  put("fiber_100g", source["fibre"]);
  put("proteins_100g", source["protein"]);
  put("salt_100g", source["salt"]);
  return out;
}

/** Saves a confident find so every later scan of this barcode is instant. */
async function store(input: {
  barcode: string;
  product: Product;
  raw: Record<string, unknown>;
  source: string;
  sourceName: string;
  sourceUrl: string;
  fieldSources: Record<string, string>;
}): Promise<void> {
  if (isPetFood(input.product)) throw new Error("Pet food is not included in Sláinte.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const product = input.product;

  // A pack someone already photographed or the owner verified is never
  // replaced by a front-of-pack web match.
  // The same goes for any record that already carries a label: a photo match only fills an empty one.
  const current = await supabaseAdmin.from("products").select(PRODUCT_COLUMNS).eq("barcode", product.barcode).maybeSingle();
  if (isProtectedSource(current.data?.source)) return;
  if (current.data && hasLabelData(rowToProduct(current.data as ProductRow))) return;

  const { error } = await supabaseAdmin.from("products").upsert(
    {
      barcode: product.barcode,
      name: product.name,
      brand: product.brand ?? null,
      image_url: product.imageUrl ?? null,
      category: product.category ?? null,
      ingredients_text: product.ingredientsText ?? null,
      nutriments: product.nutriments as never,
      additives: product.additives,
      nova_group: product.novaGroup ?? null,
      source: input.source,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "barcode" },
  );
  if (error) console.error("[slainte] identify cache write failed", error);

  try {
    const { ingestProductRecord } = await import("./ingest.server");
    await ingestProductRecord({
      scannedCode: input.barcode,
      raw: input.raw,
      source: input.source,
      sourceUrl: input.sourceUrl,
      apiVersion: `${input.source}_v1`,
      fallbackName: product.name,
      fallbackImage: product.imageUrl ?? null,
      additiveTags: product.additives,
      fieldSources: input.fieldSources,
      sourcesUsed: [input.source],
    });
  } catch (layerError) {
    console.error("[slainte] identify layer write failed", layerError);
  }
}

export const identifyFromPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => identifySchema.parse(input))
  .handler(async ({ data }): Promise<IdentifyResult> => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { ok: false, message: "Photo lookup is not configured yet." };

    const barcode = normalizeBarcode(data.barcode);

    // 1. Read the front of the pack.
    const response = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: VISION_MODEL,
        stream: true,
        reasoning: { effort: "low", summary: "auto" },
        instructions: FRONT_PROMPT,
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: "Read the front of this pack." },
              { type: "input_image", image_url: data.image },
            ],
          },
        ],
      }),
    });

    if (!response.ok || !response.body) {
      const body = await response.text();
      console.error("[slainte] front read failed", response.status, body.slice(0, 300));
      if (response.status === 429) {
        return { ok: false, message: "Too many photo lookups right now. Try again in a minute." };
      }
      if (response.status === 402 || response.status === 403) {
        return { ok: false, message: "Photo lookup is unavailable on this app right now." };
      }
      return { ok: false, message: "Could not read that photo. Try again with the front of the pack in frame." };
    }

    let content = "";
    {
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const raw = line.slice(5).trim();
          if (!raw || raw === "[DONE]") continue;
          try {
            const event = JSON.parse(raw) as { type?: string; delta?: string };
            if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
              content += event.delta;
            }
          } catch {
            // partial or keepalive line; ignore
          }
        }
      }
    }

    let front: z.infer<typeof frontSchema>;
    try {
      front = frontSchema.parse(parseJsonBlock(content));
    } catch (error) {
      console.error("[slainte] front parse failed", error);
      return { ok: false, message: "Could not read that photo. Try a sharper shot of the front." };
    }

    const productName = front.productName?.trim();
    const brand = front.brand?.trim() || undefined;
    if (!productName || (front.confidence ?? 1) < 0.35) {
      return {
        ok: false,
        message: "Couldn't read the name off that photo. Try again in better light, filling the frame.",
      };
    }

    const readAs = [brand, productName, front.sizeText?.trim()].filter(Boolean).join(" ");
    const terms = [brand, productName].filter(Boolean).join(" ");

    // The photo the person just took becomes the product image straight away.
    const { storePackPhoto } = await import("./packPhoto.server");
    const photoUrl = await storePackPhoto(barcode, data.image);
    const frontRead: FrontRead = {
      productName,
      ...(brand ? { brand } : {}),
      ...(photoUrl ? { imageUrl: photoUrl } : {}),
    };

    // 2. Verified products already waiting for their barcode.
    try {
      const { findStagedProduct, linkStagedProduct } = await import("./staged.server");
      const staged = await findStagedProduct({ ...(brand ? { brand } : {}), productName, ...(front.sizeText ? { sizeText: front.sizeText } : {}) });
      if (staged) {
        const raw: Record<string, unknown> = {
          code: barcode,
          product_name: staged.product_name,
          brands: staged.brand,
          categories: staged.category,
          ingredients_text: staged.ingredients_text,
          nutriments: staged.nutriments,
          image_front_url: staged.image_url ?? photoUrl ?? null,
          countries_tags: ["en:ireland"],
          last_modified_t: Math.floor(Date.now() / 1000),
        };
        const { mapOffProduct } = await import("./openFoodFactsAdapter");
        const mapped = mapOffProduct(barcode, raw as never);
        if (mapped) {
          const product: Product = { ...mapped, source: "brand_published" };
          await store({
            barcode,
            product,
            raw,
            source: "brand_published",
            sourceName: `${staged.brand} product label`,
            sourceUrl: staged.source_url ?? "",
            fieldSources: { name: "brand_published", ingredients: "brand_published", nutrition: "brand_published" },
          });
          await linkStagedProduct(staged.id, barcode);
          const sourceUrl = staged.source_url ?? undefined;
          return {
            ok: true,
            product,
            sourceName: sourceUrl ? new URL(sourceUrl).hostname.replace(/^www\./, "") : staged.brand,
            ...(sourceUrl ? { sourceUrl } : {}),
            readAs,
          };
        }
      }
    } catch (error) {
      console.error("[slainte] staged match failed", error);
    }

    // 3. The open food databases, searched by brand and name.
    try {
      const { searchOpenFoodFacts } = await import("./sources/offSearch");
      const fragment = await searchOpenFoodFacts({ barcode, terms });
      if (fragment) {
        const { mapOffProduct } = await import("./openFoodFactsAdapter");
        const mapped = mapOffProduct(barcode, fragment.raw as never);
        if (mapped && mapped.ingredientsText) {
          const product: Product = {
            ...mapped,
            ...(!mapped.imageUrl && photoUrl ? { imageUrl: photoUrl } : {}),
            source: "web_lookup",
          };
          await store({
            barcode,
            product,
            raw: fragment.raw,
            source: "web_lookup",
            sourceName: fragment.sourceName,
            sourceUrl: fragment.url,
            fieldSources: { name: "off_search", ingredients: "off_search", nutrition: "off_search" },
          });
          return {
            ok: true,
            product,
            sourceName: "Open Food Facts",
            sourceUrl: fragment.url,
            readAs,
          };
        }
      }
    } catch (error) {
      console.error("[slainte] name search failed", error);
    }

    // 4. The open web.
    try {
      const { findProductOnWeb, webLookupAvailable } = await import("./webIdentify.server");
      if (webLookupAvailable()) {
        const finding = await findProductOnWeb({
          ...(brand ? { brand } : {}),
          productName,
          ...(front.sizeText ? { sizeText: front.sizeText } : {}),
        });

        if (finding) {
          const nutriments = nutrimentsFromPer100(finding.per100g as Record<string, number | null> | undefined);
          const raw: Record<string, unknown> = {
            code: barcode,
            product_name: finding.productName || productName,
            brands: finding.brand || brand || null,
            ingredients_text: finding.ingredientsText,
            nutriments,
            image_front_url: finding.imageUrl ?? null,
            countries_tags: ["en:ireland"],
            last_modified_t: Math.floor(Date.now() / 1000),
          };

          const { mapOffProduct } = await import("./openFoodFactsAdapter");
          const mapped = mapOffProduct(barcode, raw as never);
          if (mapped) {
            const product: Product = {
              ...mapped,
              ...(!mapped.imageUrl && photoUrl ? { imageUrl: photoUrl } : {}),
              source: "web_lookup",
            };
            const fieldSources: Record<string, string> = { name: "web_lookup", ingredients: "web_lookup" };
            if (Object.keys(nutriments).length > 0) fieldSources["nutrition"] = "web_lookup";

            await store({
              barcode,
              product,
              raw,
              source: "web_lookup",
              sourceName: finding.sourceTitle ?? "Web page",
              sourceUrl: finding.sourceUrl,
              fieldSources,
            });

            return {
              ok: true,
              product,
              sourceName: new URL(finding.sourceUrl).hostname.replace(/^www\./, ""),
              sourceUrl: finding.sourceUrl,
              readAs,
            };
          }
        }
      }
    } catch (error) {
      console.error("[slainte] web lookup failed", error);
    }

    return {
      ok: false,
      readAs,
      front: frontRead,
      message: `Got it: "${readAs}". Now snap the ingredients and nutrition panel and Sláinte will score it straight away.`,
    };
  });

const barcodeOnlySchema = identifySchema.pick({ barcode: true });

/** Briefly remember barcodes the web lookup already failed, per server instance. */
const missCache = new Map<string, number>();
const MISS_TTL_MS = 15 * 60 * 1000;

export const lookupByBarcode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => barcodeOnlySchema.parse(input))
  .handler(async ({ data }): Promise<IdentifyResult> => {
    const barcode = normalizeBarcode(data.barcode);

    const missAt = missCache.get(barcode);
    if (missAt && Date.now() - missAt < MISS_TTL_MS) {
      return { ok: false, message: "We searched the web for this barcode just now and found nothing we can trust." };
    }

    try {
      const { findProductByBarcode, barcodeLookupAvailable } = await import("./searchLookup.server");
      if (!barcodeLookupAvailable()) {
        return { ok: false, message: "Web lookup is not configured yet." };
      }

      const finding = await findProductByBarcode(barcode);
      if (!finding) {
        missCache.set(barcode, Date.now());
        return { ok: false, message: "" };
      }

      const raw: Record<string, unknown> = {
        code: barcode,
        product_name: finding.productName,
        brands: finding.brand ?? null,
        ingredients_text: finding.ingredientsText,
        image_front_url: finding.imageUrl ?? null,
        countries_tags: ["en:ireland"],
        last_modified_t: Math.floor(Date.now() / 1000),
      };

      const { mapOffProduct } = await import("./openFoodFactsAdapter");
      const mapped = mapOffProduct(barcode, raw as never);
      if (!mapped) {
        missCache.set(barcode, Date.now());
        return { ok: false, message: "" };
      }

      const product: Product = { ...mapped, source: "web_lookup" };
      await store({
        barcode,
        product,
        raw,
        source: "web_lookup",
        sourceName: finding.sourceTitle ?? "Web page",
        sourceUrl: finding.sourceUrl,
        fieldSources: { name: "web_lookup", ingredients: "web_lookup" },
      });

      return {
        ok: true,
        product,
        sourceName: new URL(finding.sourceUrl).hostname.replace(/^www\./, ""),
        sourceUrl: finding.sourceUrl,
        readAs: [finding.brand, finding.productName].filter(Boolean).join(" "),
      };
    } catch (error) {
      console.error("[slainte] barcode lookup failed", error);
      return { ok: false, message: "The web search didn't work just now. Try again in a moment." };
    }
  });
