import { Beef, Candy, Droplet, Flame, FlaskConical, Soup, Wheat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
  NutrientIcon,
  NutrientPanelRow,
  NutrientScaleRow,
} from "@/services/score/nutrientPanel";
import type { Concern } from "@/services/score/types";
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
};

/** Same dot tokens as the Ingredients section. */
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

function tick(value: number): string {
  return Number.isInteger(value) ? `${value}` : `${value}`;
}

/** Position of the value on a four segment scale, as a 0-100 percentage. */
function markerPercent(scale: NutrientScaleRow): number {
  const points = scale.breakpoints;
  const last = points[points.length - 1] ?? 0;
  if (scale.value <= (points[0] ?? 0)) return 0;
  if (scale.value >= last) return 100;
  for (let i = 0; i < points.length - 1; i += 1) {
    const start = points[i] ?? 0;
    const end = points[i + 1] ?? 0;
    if (scale.value <= end) {
      const within = end === start ? 0 : (scale.value - start) / (end - start);
      return ((i + within) / (points.length - 1)) * 100;
    }
  }
  return 100;
}

function ScaleBar({ scale }: { scale: NutrientScaleRow }) {
  const colours = scale.direction === "lowerBetter" ? GOOD_TO_BAD : [...GOOD_TO_BAD].reverse();
  const percent = markerPercent(scale);
  return (
    <div className="pb-4 pl-9 pr-1 pt-2">
      <div className="relative pl-1 pr-3 pt-6 pb-1">
        <span
          className="absolute top-0 h-5 w-5 -translate-x-1/2 text-foreground"
          style={{ left: `${percent}%` }}
          aria-hidden
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-full w-full">
            <path d="M12 4l10 16H2L12 4z" />
          </svg>
        </span>
        <div className="flex h-1.5 overflow-hidden rounded-full">
          {colours.map((colour, index) => (
            <span key={index} className={`h-full flex-1 ${colour}`} />
          ))}
        </div>
      </div>
      <div className="mt-1 flex justify-between pl-1 pr-3 text-[11px] tabular-nums text-muted-foreground">
        {scale.breakpoints.map((point, index) => (
          <span key={index}>
            {tick(point)}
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
    <span className="flex flex-1 items-center gap-4 text-left">
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-bold">{row.label}</span>
        <span className="block truncate pt-1 text-sm font-normal text-muted-foreground">
          {row.verdict}
        </span>
      </span>
      <span className="shrink-0 text-sm font-bold tabular-nums">{row.value}</span>
      <span className={`h-3 w-3 shrink-0 rounded-full ${dotClass(row.concern)}`} aria-hidden />
    </span>
  );
}

function Row({ row }: { row: NutrientPanelRow }) {
  if (!row.scale) {
    return (
      <div className="flex border-b border-border py-4 last:border-0">
        <RowBody row={row} />
        <span className="w-4 shrink-0" aria-hidden />
      </div>
    );
  }
  return (
    <AccordionItem value={row.key} className="border-b border-border last:border-0">
      <AccordionTrigger className="py-4 hover:no-underline">
        <RowBody row={row} />
      </AccordionTrigger>
      <AccordionContent>
        <ScaleBar scale={row.scale} />
      </AccordionContent>
    </AccordionItem>
  );
}

function Group({ title, rows }: { title: string; rows: NutrientPanelRow[] }) {
  if (rows.length === 0) return null;
  return (
    <section className="rounded-2xl border border-border bg-card px-5 py-4">
      <header className="flex items-baseline justify-between">
        <h2 className="text-base font-bold">{title}</h2>
        <span className="text-sm text-muted-foreground">per 100 g</span>
      </header>
      <Accordion type="multiple" className="pt-1">
        {rows.map((row) => (
          <Row key={row.key} row={row} />
        ))}
      </Accordion>
    </section>
  );
}

export function NutrientPanel({
  negatives,
  positives,
}: {
  negatives: NutrientPanelRow[];
  positives: NutrientPanelRow[];
}) {
  if (negatives.length === 0 && positives.length === 0) return null;
  return (
    <div className="space-y-3">
      <Group title="Negatives" rows={negatives} />
      <Group title="Positives" rows={positives} />
    </div>
  );
}
