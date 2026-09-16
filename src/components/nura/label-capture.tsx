/**
 * Lets the person holding the pack fill the gaps in a product record by taking
 * a photo of the label. Nothing is saved until they confirm what Sláinte read.
 */

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readLabelPhoto, saveLabelData, type LabelData } from "@/services/products/label.functions";
import { saveScan } from "@/services/products/products.functions";

const MAX_EDGE = 1280;

/** Downscales the photo in the browser so the upload stays small and quick. */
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

function summarise(label: LabelData): string[] {
  const lines: string[] = [];
  if (label.productName) lines.push(`Name: ${label.productName}`);
  if (label.brand) lines.push(`Brand: ${label.brand}`);
  if (label.ingredientsText) lines.push(`Ingredients: ${label.ingredientsText}`);
  if (label.allergensContains?.length) lines.push(`Contains: ${label.allergensContains.join(", ")}`);
  if (label.allergensTraces?.length) lines.push(`Traces: ${label.allergensTraces.join(", ")}`);
  if (label.servingSize) lines.push(`Serving size: ${label.servingSize}`);
  const per100 = label.per100g;
  if (per100) {
    const parts = [
      per100.energyKcal != null ? `${Math.round(per100.energyKcal)} kcal` : null,
      per100.sugars != null ? `sugars ${per100.sugars} g` : null,
      per100.saturatedFat != null ? `saturated fat ${per100.saturatedFat} g` : null,
      per100.salt != null ? `salt ${per100.salt} g` : null,
      per100.fibre != null ? `fibre ${per100.fibre} g` : null,
      per100.protein != null ? `protein ${per100.protein} g` : null,
    ].filter(Boolean);
    if (parts.length > 0) lines.push(`Per 100 g: ${parts.join(", ")}`);
  }
  return lines;
}

export function LabelCapture({ barcode, missing }: { barcode: string; missing: string[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState<LabelData | null>(null);
  const queryClient = useQueryClient();
  const read = useServerFn(readLabelPhoto);
  const save = useServerFn(saveLabelData);
  const recordScan = useServerFn(saveScan);

  const readMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const images = await Promise.all(files.slice(0, 3).map(toDataUrl));
      return read({ data: { barcode, images } });
    },
    onSuccess: (result) => {
      if (result.ok) {
        setLabel(result.label);
        setError(null);
      } else {
        setError(result.message);
      }
    },
    onError: () => setError("Could not read that label. Please try again."),
  });

  const saveMutation = useMutation({
    mutationFn: async (confirmed: LabelData) => {
      const result = await save({ data: { barcode, label: confirmed } });
      // The pack has just been read, so this belongs in the person's scans too.
      await recordScan({ data: { barcode } });
      return result;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product", barcode] });
      void queryClient.invalidateQueries({ queryKey: ["scans"] });
    },
    onError: () => setError("Could not save this label. Please try again."),
  });

  if (saveMutation.isSuccess) {
    return (
      <section className="space-y-2 rounded-2xl border border-border bg-card p-6">
        <p className="flex items-center gap-2 text-sm font-bold text-primary">
          <Check className="h-4 w-4" aria-hidden />
          Saved. This product now uses the label you photographed, and it is in your recent scans.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Camera className="h-4 w-4 text-primary" aria-hidden />
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Fill the gaps from the pack
        </h2>
      </div>

      <p className="text-sm text-muted-foreground">
        {missing.length > 0
          ? `The databases are missing ${missing.join(", ")} for this product. Snap the label and Sláinte will read it.`
          : "Snap the ingredients and nutrition panels and Sláinte will read them straight off the pack."}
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

      {!label && (
        <Button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={readMutation.isPending}
          className="h-11 rounded-full px-6 text-sm font-bold"
        >
          {readMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
              Reading the label
            </>
          ) : (
            "Snap the label"
          )}
        </Button>
      )}

      {label && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-xl border border-border bg-background p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              What Sláinte read
            </p>
            <ul className="space-y-1 text-sm leading-relaxed">
              {summarise(label).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={() => saveMutation.mutate(label)}
              disabled={saveMutation.isPending}
              className="h-11 rounded-full px-6 text-sm font-bold"
            >
              {saveMutation.isPending ? "Saving" : "That is right, save it"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setLabel(null)}
              className="h-11 rounded-full px-4 text-sm font-bold"
            >
              Retake the photo
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Check this against the pack before you save. Sláinte will mark these fields as read from a
            label photo.
          </p>
        </div>
      )}

      {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
    </section>
  );
}
