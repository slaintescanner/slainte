import { Link } from "@tanstack/react-router";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { bandFor } from "@/services/score/thresholds";

/**
 * Comparable alternatives. Nothing is invented here: until the recommendation
 * catalogue holds a comparable product that Sláinte considers meaningfully
 * better, the section says so plainly.
 */
export function BetterChoices({ score }: { score: number }) {
  const strong = bandFor(score).band === "Excellent";
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border bg-card px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
      <div className="min-w-0">
        <h2 className="text-base font-bold tracking-tight">
          Better choices?{" "}
          {strong ? (
            <span className="text-sm font-normal text-muted-foreground">(Not needed)</span>
          ) : null}
        </h2>
        <p className="pt-1 text-sm text-muted-foreground">
          {strong
            ? "You're all set. This is already a great choice."
            : "No clear upgrade yet. We couldn't find a comparable product that Sláinte considers meaningfully better."}
        </p>
      </div>
      <Link
        to="/recommendations"
        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-border px-4 py-2.5 text-sm font-bold hover:bg-muted"
      >
        See alternatives
        <ChevronRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  );
}

/** Quiet pointer to the scoring methodology. */
export function MethodologyLink({
  category = "food",
}: {
  category?: "food" | "cosmetics" | "supplements";
}) {
  const copy =
    category === "cosmetics"
      ? "We read every ingredient on the label against EU safety reviews."
      : category === "supplements"
        ? "We look at the coating, fillers, sweeteners and nutrient forms."
        : "We look at nutrition, ingredients and additives.";
  return (
    <Link
      to="/methodology"
      search={{ category }}
      className="flex items-center gap-3 rounded-3xl border border-border bg-card px-5 py-4 hover:bg-muted/40 sm:px-7"
    >
      <ShieldCheck className="h-5 w-5 shrink-0 text-risk-free" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">Scored using the Sláinte method</span>
        <span className="block text-sm text-muted-foreground">
          {copy}
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
