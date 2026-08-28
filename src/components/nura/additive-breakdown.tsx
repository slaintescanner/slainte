import { Check } from "lucide-react";
import type { Concern, IngredientAssessment } from "@/services/score/types";

const LABEL: Record<Concern, string> = {
  high: "High risk",
  moderate: "Moderate risk",
  low: "Limited risk",
  none: "No risk on file",
};

function tone(concern: Concern): { dot: string; text: string; ring: string } {
  switch (concern) {
    case "high":
      return { dot: "bg-risk-high", text: "text-risk-high", ring: "border-risk-high/40" };
    case "moderate":
      return { dot: "bg-risk-moderate", text: "text-risk-moderate", ring: "border-risk-moderate/40" };
    case "low":
      return { dot: "bg-risk-low", text: "text-risk-low", ring: "border-risk-low/40" };
    default:
      return { dot: "bg-risk-free", text: "text-risk-free", ring: "border-risk-free/40" };
  }
}

const ORDER: Concern[] = ["high", "moderate", "low", "none"];

export function AdditiveBreakdown({
  additives,
}: {
  additives: IngredientAssessment[];
}) {
  const sorted = [...additives].sort(
    (a, b) => ORDER.indexOf(a.concern) - ORDER.indexOf(b.concern),
  );
  const flaggedCount = sorted.filter((item) => item.concern !== "none").length;

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-bold sm:text-xl">Additives</h2>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {sorted.length === 0
            ? "None declared"
            : `${sorted.length} found, ${flaggedCount} flagged`}
        </span>
      </div>

      {sorted.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-risk-free/40 bg-card p-5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-risk-free">
            <Check className="h-4 w-4 text-background" aria-hidden />
          </span>
          <p className="text-sm">
            No additives were declared on this label.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sorted.map((item) => {
            const t = tone(item.concern);
            return (
              <li
                key={item.normalizedName}
                className={`space-y-2 rounded-2xl border bg-card p-5 ${t.ring}`}
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-base font-bold">{item.normalizedName}</p>
                  <p className="flex items-center gap-2 text-sm">
                    {item.concern === "none" ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-risk-free">
                        <Check className="h-3 w-3 text-background" aria-hidden />
                      </span>
                    ) : (
                      <span className={`h-3 w-3 shrink-0 rounded-full ${t.dot}`} aria-hidden />
                    )}
                    <span className={`font-bold ${t.text}`}>{LABEL[item.concern]}</span>
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.explanation}</p>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Evidence: {item.evidenceLevel}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
