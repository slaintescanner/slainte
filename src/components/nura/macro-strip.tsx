import { Beef, Droplet, Wheat } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { MacroKey, MacroPill } from "@/services/score/macros";

const ICONS: Record<MacroKey, LucideIcon> = {
  protein: Beef,
  carbs: Wheat,
  fat: Droplet,
};

/**
 * Protein, carbs and fat at a glance, straight from the pack. Follows the
 * Per 100 g / Per serving switch in "What's inside".
 */
export function MacroStrip({
  pills,
  perServing,
  servingGrams,
}: {
  pills: MacroPill[];
  perServing: boolean;
  servingGrams?: number | undefined;
}) {
  if (pills.every((pill) => pill.value === undefined)) return null;
  return (
    <section
      className="@container"
      aria-label={perServing ? "Protein, carbs and fat per serving" : "Protein, carbs and fat per 100 g"}
    >
      <ul className="grid grid-cols-3 gap-2">
        {pills.map((pill) => {
          const Icon = ICONS[pill.key];
          return (
            <li key={pill.key} className="min-w-0 rounded-2xl bg-muted px-3 py-3 text-center @md:px-4">
              <span className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span className="truncate">{pill.label}</span>
              </span>
              {pill.value === undefined ? (
                <span className="mt-1 block text-sm font-semibold text-muted-foreground">Not listed</span>
              ) : (
                <span className="mt-1 block text-xl font-extrabold tabular-nums tracking-tight text-foreground">
                  {pill.value}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-1.5 text-center text-[11px] text-muted-foreground">
        {perServing
          ? servingGrams !== undefined
            ? `Per serving (${Math.round(servingGrams * 10) / 10} g)`
            : "Per serving"
          : "Per 100 g"}
      </p>
    </section>
  );
}
