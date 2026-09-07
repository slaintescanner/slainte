import { Link } from "@tanstack/react-router";
import { bandFor } from "@/services/score/thresholds";

/**
 * Comparable alternatives. Nothing is invented here: until the recommendation
 * catalogue holds a comparable product that Sláinte considers meaningfully
 * better, the section says so plainly.
 */
export function BetterChoices({ score }: { score: number }) {
  const strong = bandFor(score).band === "Excellent";
  return (
    <section className="rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <h2 className="text-lg font-bold tracking-tight">Better choices?</h2>
      <p className="pt-2 text-sm text-muted-foreground">
        {strong
          ? "You're already looking at a strong choice."
          : "No clear upgrade yet. We couldn't find a comparable product that Sláinte considers meaningfully better."}
      </p>
      <Link
        to="/recommendations"
        className="mt-4 inline-flex text-sm font-bold text-primary underline underline-offset-4 hover:opacity-80"
      >
        See alternatives →
      </Link>
    </section>
  );
}
