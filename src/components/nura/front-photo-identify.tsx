/**
 * First try for a barcode no database carries: photograph the front of the pack
 * and let Sláinte go and find the product. If the search comes up empty, the
 * ingredients-panel photo below stays the honest fallback.
 */

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { identifyFromPhoto, type FrontRead, type IdentifyFound } from "@/services/products/identify.functions";
import { saveScan } from "@/services/products/products.functions";

import { ProductScoreView } from "@/components/nura/product-score-view";
import { ProductImage } from "@/components/nura/product-image";
import { shortProductName } from "@/services/products/displayName";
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

export function FrontPhotoIdentify({
  barcode,
  front,
  onFrontRead,
}: {
  barcode: string;
  front?: FrontRead | null;
  onFrontRead?: (front: FrontRead) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<IdentifyFound | null>(null);
  const identify = useServerFn(identifyFromPhoto);
  const recordScan = useServerFn(saveScan);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const image = await toDataUrl(file);
      return identify({ data: { barcode, image } });
    },
    onSuccess: (result) => {
      if (result.ok) {
        setFound(result);
        setError(null);
        // A confirmed match goes straight into the user's history.
        save.mutate();
      } else {
        setFound(null);
        setError(result.message);
        if (result.front) onFrontRead?.(result.front);
      }
    },
    onError: () => setError("That lookup didn't work. Please try again."),
  });

  const save = useMutation({
    mutationFn: () => recordScan({ data: { barcode } }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product", barcode] });
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
  });

  if (found) {
    const product = found.product;
    return (
      <div className="space-y-4">
        <div className="space-y-2 text-center">
          <ProductImage
            src={product.imageUrl}
            alt={product.name}
            showLabel
            className="mx-auto h-32 w-32 rounded-2xl border border-border p-3"
          />
          <h2 className="text-xl font-bold tracking-tight">{shortProductName(product)}</h2>
          {product.brand ? (
            <p className="text-sm font-bold text-muted-foreground">{product.brand}</p>
          ) : null}
          {isIrishProduct(product) ? <IrishBadge /> : null}
          <p className="text-xs text-muted-foreground">
            Found on {found.sourceName}. Check it matches the pack in your hand.
          </p>
        </div>

        <ProductScoreView product={product} />

        <div className="flex flex-col items-center gap-2">
          {save.isPending ? (
            <p className="text-xs text-muted-foreground">Saving to your scans…</p>
          ) : null}
          {save.isSuccess ? (
            <p className="text-xs font-semibold text-muted-foreground">Saved to your scans.</p>
          ) : null}
          {save.isError ? (
            <Button
              type="button"
              onClick={() => save.mutate()}
              className="h-12 rounded-full px-7 text-base font-bold"
            >
              Save this product
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-full px-5 text-sm font-bold"
            onClick={() => {
              setFound(null);
              setError(null);
              save.reset();
            }}
          >
            Not this one?
          </Button>
        </div>
      </div>
    );
  }


  if (front) {
    return (
      <section className="space-y-3 rounded-2xl border border-border bg-card p-6 text-center">
        <ProductImage
          src={front.imageUrl}
          alt={front.productName}
          className="mx-auto h-32 w-32 rounded-2xl border border-border p-3"
        />
        <h2 className="text-xl font-bold tracking-tight">{front.productName}</h2>
        {front.brand ? <p className="text-sm font-bold text-muted-foreground">{front.brand}</p> : null}
        <p className="text-sm text-muted-foreground">
          Got the name and photo. Now snap the ingredients and nutrition panel below.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-6 text-center">
      <div className="flex items-center justify-center gap-2">
        <Search className="h-4 w-4 text-primary" aria-hidden />
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Let us go find it
        </h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Snap the front of the pack and Sláinte will go looking for it, in the food databases and
        across the web.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) mutation.mutate(file);
        }}
      />

      <Button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={mutation.isPending}
        className="h-12 rounded-full px-7 text-base font-bold"
      >
        {mutation.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
            Looking it up
          </>
        ) : (
          "Take a photo of the front"
        )}
      </Button>

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
    </section>
  );
}
