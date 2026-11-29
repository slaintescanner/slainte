/**
 * For a barcode no database carries: the person photographs the label, Sláinte
 * reads it, saves it with any name and photo from the front of the pack, and
 * the product page then shows the score.
 */

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readLabelPhoto, type LabelData } from "@/services/products/label.functions";
import type { FrontRead } from "@/services/products/identify.functions";
import { saveScan, submitProduct } from "@/services/products/products.functions";
import type { Product } from "@/services/products/types";
import { ProductScoreView } from "@/components/nura/product-score-view";
import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "@/components/nura/irish-badge";


const MAX_EDGE = 1280;

async function toDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not read that photo.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

/** Turns what was read off the pack into a product Sláinte can score. */
function toProduct(barcode: string, label: LabelData, front?: FrontRead | null): Product {
  const per100 = label.per100g ?? {};
  const number = (value: number | null | undefined) =>
    typeof value === "number" && Number.isFinite(value) ? value : undefined;

  return {
    id: barcode,
    barcode,
    name: front?.productName || label.productName || label.brand || "This product",
    ...(front?.brand || label.brand ? { brand: (front?.brand || label.brand)! } : {}),
    ...(front?.imageUrl ? { imageUrl: front.imageUrl } : {}),
    ...(label.ingredientsText ? { ingredientsText: label.ingredientsText } : {}),
    additives: [],
    nutriments: {
      ...(number(per100.energyKcal) !== undefined ? { energyKcal100g: number(per100.energyKcal) } : {}),
      ...(number(per100.sugars) !== undefined ? { sugars100g: number(per100.sugars) } : {}),
      ...(number(per100.saturatedFat) !== undefined
        ? { saturatedFat100g: number(per100.saturatedFat) }
        : {}),
      ...(number(per100.salt) !== undefined ? { salt100g: number(per100.salt) } : {}),
      ...(number(per100.fibre) !== undefined ? { fibre100g: number(per100.fibre) } : {}),
      ...(number(per100.protein) !== undefined ? { protein100g: number(per100.protein) } : {}),
      ...(number(per100.fat) !== undefined ? { fat100g: number(per100.fat) } : {}),
      ...(number(per100.carbohydrate) !== undefined
        ? { carbohydrates100g: number(per100.carbohydrate) }
        : {}),
    },
    organic: false,
    source: "label_photo",
  };
}

export function PersonalLabelScan({ barcode, front }: { barcode: string; front?: FrontRead | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const read = useServerFn(readLabelPhoto);
  const submit = useServerFn(submitProduct);
  const recordScan = useServerFn(saveScan);
  const queryClient = useQueryClient();

  const readMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const images = await Promise.all(files.slice(0, 3).map(toDataUrl));
      return read({ data: { barcode, images } });
    },
    onSuccess: (result) => {
      if (result.ok) {
        const next = toProduct(barcode, result.label, front);
        setProduct(next);
        setError(null);
        // Saved in one go: the product page then reloads with the score.
        save.mutate(next);
      } else {
        setError(result.message);
      }
    },
    onError: () => setError("Could not read that label. Please try again."),
  });

  // Only what the photo actually showed is written, and only when asked.
  const save = useMutation({
    mutationFn: async (product: Product) => {
      await submit({
        data: {
          barcode,
          name: product.name,
          ...(product.brand ? { brand: product.brand } : {}),
          ...(product.ingredientsText ? { ingredientsText: product.ingredientsText } : {}),
          ...(product.imageUrl ? { imageUrl: product.imageUrl } : {}),
          nutriments: product.nutriments,
          source: "label_photo" as const,
        },
      });
      await recordScan({ data: { barcode } });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product", barcode] });
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
  });

  if (product) {
    return (
      <div className="space-y-4">
        <div className="space-y-1 text-center">
          <h2 className="text-xl font-bold tracking-tight">{product.name}</h2>
          {product.brand ? (
            <p className="text-sm font-bold text-muted-foreground">{product.brand}</p>
          ) : null}
          {isIrishProduct(product) ? <IrishBadge /> : null}
          <p className="text-xs text-muted-foreground">
            Read from your photo. Check it against the pack.
          </p>
        </div>
        <ProductScoreView product={product} />
        <div className="flex flex-col items-center gap-2">
          <Button
            type="button"
            disabled={save.isPending || save.isSuccess}
            onClick={() => save.mutate(product)}
            className="h-12 rounded-full px-7 text-base font-bold"
          >
            {save.isPending ? "Saving and scoring" : save.isSuccess ? "Saved" : "Try saving again"}
          </Button>
          {save.isSuccess ? (
            <p className="text-xs text-muted-foreground">Saved to your scans.</p>
          ) : null}
          {save.isError ? (
            <p className="text-xs text-muted-foreground">
              That didn't save. Please try again in a moment.
            </p>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-full px-5 text-sm font-bold"
            onClick={() => {
              setProduct(null);
              setError(null);
              save.reset();
            }}
          >
            Take another photo
          </Button>
        </div>
      </div>
    );
  }


  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-6 text-center">
      <div className="flex items-center justify-center gap-2">
        <Camera className="h-4 w-4 text-primary" aria-hidden />
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Read it off the pack
        </h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Take a photo of the ingredients, and the nutrition panel if there is one. Sláinte will read it,
        save it and score it straight away.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) readMutation.mutate(files);
        }}
      />

      <Button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={readMutation.isPending}
        className="h-12 rounded-full px-7 text-base font-bold"
      >
        {readMutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
            Reading the label
          </>
        ) : (
          "Take a photo of the ingredients"
        )}
      </Button>

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
    </section>
  );
}
