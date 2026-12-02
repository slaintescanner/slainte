import { Check } from "lucide-react";
import type { Concern } from "@/services/score/types";
import {
  isDeclaredFragranceAllergen,
  type CosmeticIngredientEntry,
} from "@/services/score/cosmeticIngredients";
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

function IngredientGroup({
  title,
  items,
}: {
  title: string;
  items: CosmeticIngredientEntry[];
}) {
  if (items.length === 0) return null;

  return (
    <div className="pt-4 first:pt-1">
      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
        {title} <span className="tabular-nums">({items.length})</span>
      </h3>
      <Accordion type="multiple">
        {items.map((item, index) => {
          const tone = riskTone(item.concern);
          return (
            <AccordionItem key={`${item.name}-${index}`} value={`${title}-${item.name}-${index}`}>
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
                    <p className={`text-sm font-bold leading-snug [text-wrap:pretty] ${tone.text}`}>{item.effect}</p>
                  ) : null}
                  {item.role ? (
                    <p className="text-sm font-bold text-foreground">{item.role}</p>
                  ) : null}
                  <p className="text-sm leading-relaxed text-muted-foreground [text-wrap:pretty]">
                    {item.explanation}
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}

/** Every printed ingredient, with contact allergy kept distinct from systemic hazards. */
export function CosmeticIngredients({ items }: { items: CosmeticIngredientEntry[] }) {
  const sorted = [...items].sort((a, b) => {
    const rank = ORDER.indexOf(a.concern) - ORDER.indexOf(b.concern);
    if (rank !== 0) return rank;
    return Number(b.known) - Number(a.known);
  });
  const contactSensitizers = sorted.filter(
    (item) => item.known && item.concern !== "high" && isDeclaredFragranceAllergen(item),
  );
  const systemicHazards = sorted.filter((item) => item.known && item.concern === "high");
  const otherFlagged = sorted.filter(
    (item) =>
      item.known &&
      item.concern !== "none" &&
      item.concern !== "high" &&
      !isDeclaredFragranceAllergen(item),
  );
  const remaining = sorted.filter(
    (item) => !item.known || (item.concern === "none" && !isDeclaredFragranceAllergen(item)),
  );

  return (
    <section className="rounded-3xl border border-border bg-card px-4 py-4 sm:px-6">
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-muted-foreground">
        Ingredients
      </h2>

      {contactSensitizers.length > 0 ? (
        <div className="mt-3 space-y-2 rounded-2xl bg-muted px-4 py-3">
          <p className="text-sm font-bold">Contact sensitizers, not systemic health hazards</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            These declared fragrance allergens often occur naturally in essential oils. They can
            trigger contact allergy in sensitised skin, which is a different concern from the
            systemic health hazards listed separately.
          </p>
          <p className="inline-flex rounded-full bg-risk-free/10 px-3 py-1 text-xs font-bold text-risk-free">
            Safe for most skin. Patch-test if sensitive to fragrance.
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {systemicHazards.length === 0
              ? "No high-risk systemic concerns are flagged on this label."
              : `${systemicHazards.length} high-risk systemic concern${systemicHazards.length === 1 ? " is" : "s are"} listed below.`}
          </p>
        </div>
      ) : null}

      <IngredientGroup title="Systemic health hazards" items={systemicHazards} />
      <IngredientGroup title="Contact sensitizers" items={contactSensitizers} />
      <IngredientGroup title="Other ingredients to note" items={otherFlagged} />
      <IngredientGroup title="No current concern" items={remaining} />
    </section>
  );
}
