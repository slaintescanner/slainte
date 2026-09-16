import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Check, Database, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitProductCorrection } from "@/services/products/products.functions";
import type { ProductDataLayer } from "@/services/products/types";

const STATUS_COPY: Record<ProductDataLayer["allergens"][number]["status"], string> = {
  contains: "Contains",
  may_contain: "May contain",
  traces: "Traces",
  unknown: "Not declared",
};

/** Allergens exactly as the label declares them. Sláinte never infers an allergen. */
export function AllergenPanel({ allergens }: { allergens: ProductDataLayer["allergens"] }) {
  if (allergens.length === 0) return null;

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 text-primary" aria-hidden />
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Allergens on the label
        </h2>
      </div>
      <ul className="flex flex-wrap gap-2">
        {allergens.map((entry) => (
          <li
            key={`${entry.status}-${entry.allergen}`}
            className="rounded-full border border-border px-3 py-1 text-xs font-bold capitalize"
          >
            {STATUS_COPY[entry.status]}: {entry.allergen}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Taken straight from the declared label text. Always check the pack itself if you have an
        allergy.
      </p>
    </section>
  );
}

/**
 * How complete the product record is, plus where it came from. This describes
 * the data, never the food, so it is kept well away from the Sláinte Score.
 */
export function DataQualityPanel({
  layer,
  barcode,
}: {
  layer: ProductDataLayer;
  barcode: string;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <Database className="h-4 w-4 text-primary" aria-hidden />
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Data on this product
        </h2>
      </div>

      <p className="text-base font-bold">{layer.completenessLabel}</p>

      {layer.missing.length > 0 && (
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>Missing from the source record: {layer.missing.join(", ")}.</span>
        </p>
      )}

      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Ingredients listed
          </dt>
          <dd className="font-bold">{layer.ingredientsCount}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Additives found
          </dt>
          <dd className="font-bold">{layer.additivesCount}</dd>
        </div>
        {layer.servingSize && (
          <div>
            <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              Serving size
            </dt>
            <dd className="font-bold">{layer.servingSize}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Source
          </dt>
          <dd className="font-bold">
            {layer.sourceNames && layer.sourceNames.length > 0
              ? layer.sourceNames.join(", ")
              : layer.sourceName}
          </dd>
        </div>
      </dl>

      {layer.fieldSources && Object.keys(layer.fieldSources).length > 0 && (
        <ul className="space-y-1 text-xs text-muted-foreground">
          {Object.entries(layer.fieldSources).map(([field, key]) => (
            <li key={field}>
              {FIELD_LABELS[field] ?? field}: {SOURCE_LABELS[key] ?? key}
            </li>
          ))}
        </ul>
      )}

      {layer.sourceLastUpdated && (
        <p className="text-xs text-muted-foreground">
          Source record last updated {new Date(layer.sourceLastUpdated).toLocaleDateString()}.
        </p>
      )}

      <CorrectionForm barcode={barcode} />
    </section>
  );
}

const FIELD_LABELS: Record<string, string> = {
  product_name: "Product name",
  brand: "Brand",
  ingredients: "Ingredients",
  nutrition: "Nutrition",
  allergens: "Allergens",
  image: "Photo",
};

const SOURCE_LABELS: Record<string, string> = {
  open_food_facts: "from Open Food Facts",
  open_products_facts: "from Open Products Facts",
  open_beauty_facts: "from Open Beauty Facts",
  nura_irish: "from the Sláinte Irish catalogue",
  off_search: "from an Open Food Facts Irish search",
  usda_fdc: "from USDA FoodData Central",
  nih_dsld: "from the NIH supplement label database",
  label_photo: "read from a label photo",
  community: "added by a Sláinte user",
  brand_published: "from the brand's own published pack data",
};

const FIELDS = [
  { value: "product_name", label: "Product name" },
  { value: "brand", label: "Brand" },
  { value: "ingredients", label: "Ingredients" },
  { value: "nutrition", label: "Nutrition" },
  { value: "allergens", label: "Allergens" },
  { value: "image", label: "Photo" },
  { value: "other", label: "Something else" },
] as const;

function CorrectionForm({ barcode }: { barcode: string }) {
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<(typeof FIELDS)[number]["value"]>("ingredients");
  const [note, setNote] = useState("");

  const mutation = useMutation({
    mutationFn: (input: { field: string; note: string }) =>
      submitProductCorrection({
        data: { barcode, field: input.field as (typeof FIELDS)[number]["value"], note: input.note },
      }),
  });

  if (mutation.isSuccess) {
    return (
      <p className="flex items-center gap-2 text-sm font-bold text-primary">
        <Check className="h-4 w-4" aria-hidden />
        Thanks. We have logged your correction for review.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-bold text-primary underline underline-offset-4 hover:opacity-80"
      >
        Something wrong here? Suggest a correction
      </button>
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        mutation.mutate({ field, note });
      }}
    >
      <label className="block text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
        What is wrong?
        <select
          value={field}
          onChange={(event) => setField(event.target.value as (typeof FIELDS)[number]["value"])}
          className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold normal-case tracking-normal text-foreground"
        >
          {FIELDS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <Input
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Tell us what the pack actually says"
        className="h-11 rounded-xl"
      />
      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={mutation.isPending || note.trim().length < 3}
          className="h-11 rounded-full px-6 text-sm font-bold"
        >
          {mutation.isPending ? "Sending" : "Send correction"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => setOpen(false)}
          className="h-11 rounded-full px-4 text-sm font-bold"
        >
          Cancel
        </Button>
      </div>
      {mutation.isError && (
        <p className="text-sm font-semibold text-destructive">
          You need to be signed in to send a correction.
        </p>
      )}
    </form>
  );
}
