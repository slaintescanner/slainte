import { Beef, ChefHat, Candy, Droplet, Flame, FlaskConical, Soup, Wheat, WheatOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NutrientIcon } from "@/services/score/nutrientPanel";
import type { DietContext } from "@/services/score/dailyReference";
import type { Concern } from "@/services/score/types";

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

/**
 * Plain-language context for a healthy diet, judged against EU Reference
 * Intakes. Presentation only: the Sláinte Score is unchanged by anything here.
 */
export function DietContextChips({
  context,
  culinaryPaste = false,
}: {
  context: DietContext;
  culinaryPaste?: boolean;
}) {
  if (context.note) {
    return <p className="text-sm text-muted-foreground">{context.note}</p>;
  }
  if (context.chips.length === 0 && !culinaryPaste) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {culinaryPaste ? (
        <li className="flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-sm font-medium text-foreground">
          <ChefHat className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>Culinary paste</span>
        </li>
      ) : null}
      {context.chips.map((chip) => {
        const Icon = ICONS[chip.icon];
        return (
          <li
            key={chip.key}
            className="flex items-center gap-2 rounded-full bg-muted px-3 py-2 text-sm font-medium text-foreground"
          >
            <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            <span>{chip.label}</span>
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${dotClass(chip.concern)}`}
              aria-hidden
            />
          </li>
        );
      })}
    </ul>
  );
}
