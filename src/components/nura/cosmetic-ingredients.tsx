import { Check } from "lucide-react";
import type { Concern } from "@/services/score/types";
import type { CosmeticIngredientEntry } from "@/services/score/cosmeticIngredients";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const RISK_LABEL: Record<Concern, string> = {
  high: "High risk",
  moderate: "Moderate risk",
  low: "Low risk",
  none: "No risk",
};

export function riskTone(concern: Concern): { dot: string; text: string } {
  switch (concern) {
    case "high":
      return { dot: "bg-risk-high", text: "text-risk-high" };
    case "moderate":
      return { dot: "bg-risk-moderate", text: "text-risk-moderate" };
    case "low":
      return { dot: "bg-risk-low", text: "text-risk-low" };
    default:
      return { dot: "bg-risk-free", text: "text-risk-free" };
  }
}

const ORDER: Concern[] = ["high", "moderate", "low", "none"];

/** Every printed ingredient, worst first, each one tappable for the reason. */
export function CosmeticIngredients({ items }: { items: CosmeticIngredientEntry[] }) {
  const sorted = [...items].sort((a, b) => {
    const rank = ORDER.indexOf(a.concern) - ORDER.indexOf(b.concern);
    if (rank !== 0) return rank;
    return Number(b.known) - Number(a.known);
  });

  return (
    <section className="rounded-3xl border border-border bg-card px-4 py-4 sm:px-6">
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-muted-foreground">
        Ingredients
      </h2>
      <Accordion type="multiple" className="pt-1">
        {sorted.map((item, index) => {
          const tone = riskTone(item.concern);
          return (
            <AccordionItem key={`${item.name}-${index}`} value={`${item.name}-${index}`}>
              <AccordionTrigger className="py-3 hover:no-underline">
                <span className="flex flex-1 items-start gap-3 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{item.displayName}</span>
                    <span className={`flex items-center gap-2 pt-0.5 text-xs font-bold ${tone.text}`}>
                      {item.concern === "none" && item.known ? (
                        <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-risk-free">
                          <Check className="h-2.5 w-2.5 text-background" aria-hidden />
                        </span>
                      ) : (
                        <span
                          className={`h-3 w-3 shrink-0 rounded-full ${item.known ? tone.dot : "bg-muted-foreground/40"}`}
                          aria-hidden
                        />
                      )}
                      <span className={item.known ? "" : "text-muted-foreground"}>
                        {item.known ? RISK_LABEL[item.concern] : "Not rated yet"}
                      </span>
                    </span>
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-2 pb-2">
                  {item.effect ? (
                    <p className={`text-sm font-bold leading-snug ${tone.text}`}>{item.effect}</p>
                  ) : null}
                  {item.role ? (
                    <p className="text-sm font-bold text-foreground">{item.role}</p>
                  ) : null}
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.explanation}
                  </p>
                </div>
              </AccordionContent>

            </AccordionItem>
          );
        })}
      </Accordion>
    </section>
  );
}
