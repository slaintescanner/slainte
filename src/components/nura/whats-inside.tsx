import { useRef, useState, type ReactNode } from "react";
import { Beef, Candy, ChevronDown, Droplet, Flame, FlaskConical, Soup, Wheat, WheatOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { sweetenerCountOf } from "@/services/score/additives";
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
    <span className="flex min-w-0 flex-1 items-center gap-3 text-left">
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-bold">{row.label}</span>
          {row.note ? (
            <span className="shrink-0 rounded-full bg-risk-free/15 px-2 py-0.5 text-xs font-bold text-risk-free">
              {row.note}
            </span>
          ) : null}
        </span>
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
            <AccordionTrigger className="min-w-0 py-3 hover:no-underline [&>svg]:hidden">
              <RowBody row={row} />
            </AccordionTrigger>
            <AccordionContent>
              <ScaleBar scale={row.scale} />
            </AccordionContent>
          </AccordionItem>
        ) : (
          <div key={row.key} className="flex min-w-0 border-b border-border py-3 last:border-0">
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
  open,
  onOpenChange,
}: {
  row: NutrientPanelRow;
  additives: IngredientAssessment[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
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
    <Accordion
      type="single"
      collapsible
      value={open ? "additives" : ""}
      onValueChange={(value) => onOpenChange(value === "additives")}
      className="rounded-2xl border border-border px-4"
    >
      <AccordionItem value="additives" className="border-0">
        <AccordionTrigger className="min-w-0 py-3 hover:no-underline [&>svg]:hidden">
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

/**
 * Shown in "Watch out for" when the macro table has nothing to flag but the
 * label still declares additives. Opening it reveals the breakdown underneath.
 */
function AdditiveCallout({
  total,
  sweeteners,
  concern,
  onOpen,
}: {
  total: number;
  sweeteners: number;
  concern: Concern;
  onOpen: () => void;
}) {
  const tone = additiveTone(concern);
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`mt-3 w-full rounded-xl border bg-background p-3 text-left transition-colors hover:bg-muted ${tone.ring}`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className={`text-sm font-bold ${tone.text}`}>Additives and sweeteners</span>
        <ChevronDown className={`h-4 w-4 shrink-0 ${tone.text}`} aria-hidden />
      </span>
      <span className="block pt-1 text-sm leading-relaxed text-muted-foreground">
        {total === 1 ? "One additive declared" : `${total} additives declared`}
        {sweeteners > 0
          ? sweeteners === 1
            ? ", including one artificial sweetener"
            : `, including ${sweeteners} artificial sweeteners`
          : ""}
        . Open the breakdown to see what each one does.
      </span>
    </button>
  );
}

function Column({
  heading,
  accent,
  rows,
  empty,
  callout,
}: {
  heading: string;
  accent: string;
  rows: NutrientPanelRow[];
  empty: string;
  callout?: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-border px-4 pb-2 pt-3">
      <h3 className={`border-b-2 pb-2 text-sm font-bold ${accent}`}>{heading}</h3>
      {rows.length === 0 ? (
        callout ?? <p className="py-3 text-sm text-muted-foreground">{empty}</p>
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
  fixedLabel,
  culinaryPaste = false,
  naturalSugars = false,
  rowNotes = {},
}: {
  /** Whole-food tags by row key, e.g. saturatedFat: "Dairy fat". */
  rowNotes?: Partial<Record<string, string>>;
  /** Sugar comes only from dates, honey or fruit, so the sugar row says so. */
  naturalSugars?: boolean;
  /** Shown instead of the switch when there is only one way to read the panel, e.g. "Per 330 ml". */
  fixedLabel?: string | undefined;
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
  const tag = (row: NutrientPanelRow): NutrientPanelRow => {
    if (naturalSugars && row.key === "sugars") return { ...row, note: "All natural" };
    const note = rowNotes[row.key];
    return note ? { ...row, note } : row;
  };
  const good = positives.filter((row) => !isAdditive(row)).map(tag);
  const watch = negatives.filter((row) => !isAdditive(row)).map(tag);
  const [additivesOpen, setAdditivesOpen] = useState(false);
  const additiveSection = useRef<HTMLDivElement | null>(null);
  if (good.length === 0 && watch.length === 0 && !additiveRow) return null;

  const showSwitch = mode !== undefined && onModeChange !== undefined;
  const sweeteners = sweetenerCountOf(additives);
  // A clean macro table must not claim "Nothing significant" while the additive
  // drawer underneath it lists several, so point the reader at that drawer.
  const showAdditiveCallout =
    watch.length === 0 && additiveRow !== undefined && additives.length > 0;
  const additiveConcern: Concern = additives.some((item) => item.concern === "high")
    ? "high"
    : "moderate";
  const openAdditives = () => {
    setAdditivesOpen(true);
    additiveSection.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section className="@container rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
        <h2 className="text-lg font-bold tracking-tight">
          What&apos;s inside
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
        ) : fixedLabel ? (
          <span className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs font-bold text-muted-foreground">
            {fixedLabel}
          </span>
        ) : null}
        {showSwitch && mode === "serving" && servingLabel ? (
          <p className="w-full text-xs text-muted-foreground">One serving: {servingLabel}</p>
        ) : null}
      </div>
      <div className="grid gap-4 @2xl:grid-cols-2">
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
          callout={
            showAdditiveCallout ? (
              <AdditiveCallout
                total={additives.length}
                sweeteners={sweeteners}
                concern={additiveConcern}
                onOpen={openAdditives}
              />
            ) : undefined
          }
        />
      </div>
      {additiveRow ? (
        <div className="pt-4" ref={additiveSection}>
          <AdditiveRow
            row={additiveRow}
            additives={additives}
            open={additivesOpen}
            onOpenChange={setAdditivesOpen}
          />
        </div>
      ) : null}
    </section>
  );
}
