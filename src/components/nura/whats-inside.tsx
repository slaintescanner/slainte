import { Beef, Candy, Droplet, Flame, FlaskConical, Soup, Wheat, WheatOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
  NutrientIcon,
  NutrientPanelRow,
  NutrientScaleRow,
} from "@/services/score/nutrientPanel";
import type { Concern, IngredientAssessment } from "@/services/score/types";
import { ADDITIVE_ORDER, AdditiveDetail, additiveTone } from "@/components/nura/additive-detail";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const ICONS: Record<NutrientIcon, LucideIcon> = {
  energy: Flame,
  sugars: Candy,
  saturatedFat: Droplet,
  salt: Soup,
  fibre: Wheat,
  protein: Beef,
  additives: FlaskConical,
  glutenFree: WheatOff,
};

/** Same dot tokens as the ingredient rows. */
function dotClass(concern: Concern): string {
  switch (concern) {
    case "high":
      return "bg-risk-high";
    case "moderate":
      return "bg-risk-moderate";
    case "low":
      return "bg-risk-low";
    default:
      return "bg-risk-free";
  }
}

const GOOD_TO_BAD = ["bg-risk-free", "bg-risk-low", "bg-risk-moderate", "bg-risk-high"];

function ScaleBar({ scale }: { scale: NutrientScaleRow }) {
  const colours = scale.direction === "lowerBetter" ? GOOD_TO_BAD : [...GOOD_TO_BAD].reverse();
  return (
    <div className="pb-4 pl-8 pr-1 pt-1">
      <div className="flex h-1.5 overflow-hidden rounded-full">
        {colours.map((colour, index) => (
          <span key={index} className={`h-full flex-1 ${colour}`} />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] tabular-nums text-muted-foreground">
        {scale.breakpoints.map((point, index) => (
          <span key={index}>
            {point}
            {scale.openEnded && index === scale.breakpoints.length - 1 ? "+" : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function RowBody({ row }: { row: NutrientPanelRow }) {
  const Icon = ICONS[row.icon];
  return (
    <span className="flex flex-1 items-center gap-3 text-left">
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{row.label}</span>
        <span className="block truncate text-sm font-normal text-muted-foreground">
          {row.verdict}
        </span>
        {row.daily ? (
          <span className="block pt-0.5 text-xs font-normal leading-4 text-muted-foreground">
            {row.daily}
          </span>
        ) : null}
      </span>
      <span className="shrink-0 text-sm font-bold tabular-nums">{row.value}</span>
      <span className={`h-3 w-3 shrink-0 rounded-full ${dotClass(row.concern)}`} aria-hidden />
    </span>
  );
}

function NutrientRows({ rows }: { rows: NutrientPanelRow[] }) {
  return (
    <Accordion type="multiple">
      {rows.map((row) =>
        row.scale ? (
          <AccordionItem key={row.key} value={row.key} className="border-b border-border last:border-0">
            <AccordionTrigger className="py-3 hover:no-underline [&>svg]:hidden">
              <RowBody row={row} />
            </AccordionTrigger>
            <AccordionContent>
              <ScaleBar scale={row.scale} />
            </AccordionContent>
          </AccordionItem>
        ) : (
          <div key={row.key} className="flex border-b border-border py-3 last:border-0">
            <RowBody row={row} />
          </div>
        ),
      )}
    </Accordion>
  );
}

function AdditiveRow({
  row,
  additives,
}: {
  row: NutrientPanelRow;
  additives: IngredientAssessment[];
}) {
  const sorted = [...additives].sort(
    (a, b) => ADDITIVE_ORDER.indexOf(a.concern) - ADDITIVE_ORDER.indexOf(b.concern),
  );
  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border border-border px-4 py-3">
        <RowBody row={row} />
      </div>
    );
  }
  return (
    <Accordion type="single" collapsible className="rounded-2xl border border-border px-4">
      <AccordionItem value="additives" className="border-0">
        <AccordionTrigger className="py-3 hover:no-underline [&>svg]:hidden">
          <RowBody row={row} />
        </AccordionTrigger>
        <AccordionContent>
          <ul className="space-y-3 pb-4 pt-1">
            {sorted.map((item) => (
              <li
                key={item.normalizedName}
                className={`rounded-xl border bg-background p-4 ${additiveTone(item.concern).ring}`}
              >
                <AdditiveDetail item={item} />
              </li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function Column({
  heading,
  accent,
  rows,
  empty,
}: {
  heading: string;
  accent: string;
  rows: NutrientPanelRow[];
  empty: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border px-4 pb-2 pt-3">
      <h3 className={`border-b-2 pb-2 text-sm font-bold ${accent}`}>{heading}</h3>
      {rows.length === 0 ? (
        <p className="py-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <NutrientRows rows={rows} />
      )}
    </div>
  );
}

/**
 * "What's inside": strengths and weaknesses side by side, with the additive
 * count as a full-width row underneath. Grouping, wording and colours all come
 * from the existing scoring output. When the pack states a serving size, a
 * Per 100 g / Per serving switch sits in the header.
 */
export function WhatsInside({
  negatives,
  positives,
  additives = [],
  mode,
  onModeChange,
  servingLabel,
  culinaryPaste = false,
}: {
  culinaryPaste?: boolean;
  negatives: NutrientPanelRow[];
  positives: NutrientPanelRow[];
  additives?: IngredientAssessment[];
  /** Serving switch state; omit both to hide the switch. */
  mode?: "100g" | "serving" | undefined;
  onModeChange?: ((mode: "100g" | "serving") => void) | undefined;
  /** Pack-stated serving text, e.g. "1 portion (30 g)". */
  servingLabel?: string | undefined;
}) {
  const isAdditive = (row: NutrientPanelRow) => row.key === "additives";
  const additiveRow = [...positives, ...negatives].find(isAdditive);
  const good = positives.filter((row) => !isAdditive(row));
  const watch = negatives.filter((row) => !isAdditive(row));
  if (good.length === 0 && watch.length === 0 && !additiveRow) return null;

  const showSwitch = mode !== undefined && onModeChange !== undefined;

  return (
    <section className="rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
        <h2 className="text-lg font-bold tracking-tight">
          What&apos;s inside{" "}
          <span className="text-sm font-normal text-muted-foreground">
            {mode === "serving" && servingLabel
              ? `(per serving: ${servingLabel})`
              : "(per 100 g)"}
          </span>
        </h2>
        {showSwitch ? (
          <div
            className="flex shrink-0 rounded-full border border-border bg-background p-0.5"
            role="group"
            aria-label="Show nutrition per 100 g or per serving"
          >
            {(
              [
                { key: "100g", label: "Per 100 g" },
                { key: "serving", label: "Per serving" },
              ] as const
            ).map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => onModeChange(option.key)}
                aria-pressed={mode === option.key}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  mode === option.key
                    ? "bg-foreground text-background"
                    : "text-muted-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Column
          heading="The Good Stuff"
          accent="border-risk-free text-risk-free"
          rows={good}
          empty="Nothing stands out here."
        />
        <Column
          heading="Watch out for"
          accent="border-risk-moderate text-risk-moderate"
          rows={watch}
          empty="Nothing significant."
        />
      </div>
      {additiveRow ? (
        <div className="pt-4">
          <AdditiveRow row={additiveRow} additives={additives} />
        </div>
      ) : null}
      {culinaryPaste ? (
        <div className="mt-4 rounded-2xl border border-risk-free/40 bg-risk-free/10 px-4 py-3">
          <p className="text-sm font-bold">Why this paste still rates well</p>
          <p className="pt-1 text-sm text-muted-foreground">
            The list is real aromatics, chilli, garlic, herbs and spices, with nothing flagged. The salt
            looks high per 100 g, but a spoon or two seasons a whole pot, so you eat a fraction of it.
            Go easy if you're watching salt.
          </p>
        </div>
      ) : null}
    </section>
  );
}
