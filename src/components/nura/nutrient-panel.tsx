import { Beef, Candy, Droplet, Flame, FlaskConical, Soup, Wheat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NutrientIcon, NutrientPanelRow } from "@/services/score/nutrientPanel";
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

function Row({ row }: { row: NutrientPanelRow }) {
  const Icon = ICONS[row.icon];
  return (
    <li className="flex items-center gap-4 border-b border-border py-4 last:border-0">
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-bold">{row.label}</span>
        <span className="block truncate pt-1 text-sm text-muted-foreground">{row.verdict}</span>
      </span>
      <span className="shrink-0 text-sm font-bold tabular-nums">{row.value}</span>
      <span className={`h-3 w-3 shrink-0 rounded-full ${dotClass(row.concern)}`} aria-hidden />
    </li>
  );
}

function Group({ title, rows }: { title: string; rows: NutrientPanelRow[] }) {
  if (rows.length === 0) return null;
  return (
    <AccordionItem value={title} className="rounded-2xl border border-border bg-card px-5">
      <AccordionTrigger className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground hover:no-underline">
        {title}
      </AccordionTrigger>
      <AccordionContent>
        <ul>
          {rows.map((row) => (
            <Row key={row.key} row={row} />
          ))}
        </ul>
      </AccordionContent>
    </AccordionItem>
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
    <Accordion type="multiple" className="space-y-3">
      <Group title="Negatives" rows={negatives} />
      <Group title="Positives" rows={positives} />
    </Accordion>
  );
}
