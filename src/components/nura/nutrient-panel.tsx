import { Beef, Candy, Droplet, Flame, FlaskConical, Soup, Wheat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NutrientIcon, NutrientPanelRow } from "@/services/score/nutrientPanel";
import type { Concern } from "@/services/score/types";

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

function Group({ title, rows, showTitle = true }: { title: string; rows: NutrientPanelRow[]; showTitle?: boolean }) {
  if (rows.length === 0) return null;
  return (
    <div className="space-y-3">
      {showTitle && (
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {title}
        </h3>
      )}
      <ul className="rounded-2xl border border-border bg-card px-5">
        {rows.map((row) => (
          <Row key={row.key} row={row} />
        ))}
      </ul>
    </div>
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
    <section className="space-y-4">
      <Group title="Negatives" rows={negatives} showTitle={false} />
      <Group title="Positives" rows={positives} />
    </section>
  );
}
