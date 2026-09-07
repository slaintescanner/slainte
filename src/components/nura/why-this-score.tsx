import { Sparkles } from "lucide-react";
import { bandFor } from "@/services/score/thresholds";

/** Factual explanation of the result, using the scoring engine's own reason lines. */
export function WhyThisScore({ score, reasons }: { score: number; reasons: string[] }) {
  if (reasons.length === 0) return null;
  const band = bandFor(score).band.toLowerCase();
  return (
    <section className="flex gap-4 rounded-3xl border border-border bg-risk-free/5 px-5 py-6 sm:px-7">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-risk-free/15">
        <Sparkles className="h-5 w-5 text-risk-free" aria-hidden />
      </span>
      <div className="min-w-0">
        <h2 className="text-base font-bold tracking-tight">Why this score is {band}</h2>
        <ul className="space-y-1 pt-2">
          {reasons.map((reason) => (
            <li key={reason} className="text-sm text-muted-foreground">
              {reason}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
