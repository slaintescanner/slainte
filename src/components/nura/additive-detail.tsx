import { Check } from "lucide-react";
import type { Concern, IngredientAssessment } from "@/services/score/types";

export const ADDITIVE_LEVEL_LABEL: Record<Concern, string> = {
  high: "Higher attention",
  moderate: "Some attention",
  low: "Low attention",
  none: "No attention flags",
};

const FLAG_LABEL: Record<string, string> = {
  eu_attention_warning: "EU colour warning",
  eu_southampton_colour_warning: "EU colour warning",
  sulphite: "Sulphites",
  sulphites: "Sulphites",
  sulphite_labelling: "Sulphites",
  nitrite: "Nitrites",
  nitrites: "Nitrites",
  nitrate: "Nitrates",
  nitrates: "Nitrates",
  nitrate_nitrite: "Nitrates and nitrites",
  phenylalanine_labelling: "Phenylalanine labelling",
  phenylalanine: "Phenylalanine labelling",
  animal_derived: "Animal derived",
  animal_derived_possible: "Possible animal sourcing",
  not_currently_authorised_for_food: "Not currently authorised for EU food",
};

export function additiveFlagChips(item: IngredientAssessment): string[] {
  const chips = (item.flags ?? [])
    .map((flag) => FLAG_LABEL[flag] ?? null)
    .filter((label): label is string => Boolean(label));
  return Array.from(new Set(chips));
}

export function additiveTone(concern: Concern): { dot: string; text: string; ring: string } {
  switch (concern) {
    case "high":
      return { dot: "bg-risk-high", text: "text-risk-high", ring: "border-risk-high/40" };
    case "moderate":
      return {
        dot: "bg-risk-moderate",
        text: "text-risk-moderate",
        ring: "border-risk-moderate/40",
      };
    case "low":
      return { dot: "bg-risk-low", text: "text-risk-low", ring: "border-risk-low/40" };
    default:
      return { dot: "bg-risk-free", text: "text-risk-free", ring: "border-risk-free/40" };
  }
}

export const ADDITIVE_ORDER: Concern[] = ["high", "moderate", "low", "none"];

/** Name, attention level, explanation and flag chips for a single additive. */
export function AdditiveDetail({ item }: { item: IngredientAssessment }) {
  const t = additiveTone(item.concern);
  const chips = additiveFlagChips(item);
  const unauthorised = item.euFoodStatus === "not_currently_authorised_for_food";
  return (
    <div className="space-y-2">
      <p className="text-base font-bold">{item.normalizedName}</p>
      <p className="flex items-center gap-2 text-sm">
        {item.concern === "none" ? (
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-risk-free">
            <Check className="h-3 w-3 text-background" aria-hidden />
          </span>
        ) : (
          <span className={`h-3 w-3 shrink-0 rounded-full ${t.dot}`} aria-hidden />
        )}
        <span className={`font-bold ${t.text}`}>{ADDITIVE_LEVEL_LABEL[item.concern]}</span>
        {item.functionalClass ? (
          <span className="text-muted-foreground">{item.functionalClass}</span>
        ) : null}
      </p>
      <p className="text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">{item.explanation}</p>
      {unauthorised ? (
        <p className="text-sm font-bold text-risk-high">
          Not currently authorised as a food additive in the EU.
        </p>
      ) : null}
      {item.regulatoryNote ? (
        <p className="text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">{item.regulatoryNote}</p>
      ) : null}
      {chips.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <li
              key={chip}
              className="rounded-full border border-border px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground"
            >
              {chip}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
