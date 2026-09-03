import { AlertTriangle, Minus } from "lucide-react";
import { CRITICAL_VERDICT, bandFor } from "@/services/score/thresholds";
import type { SláinteScoreResult } from "@/services/score/types";

export function ScoreCard({ result }: { result: SláinteScoreResult }) {
  const tier = bandFor(result.score);
  const verdict = result.criticalFlag ? CRITICAL_VERDICT : tier.verdict;

  return (
    <section className="space-y-6 rounded-2xl border border-border bg-card p-8">
      <div className="text-center">
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Sláinte Score
        </h2>
        <p className={`pt-2 text-[4.5rem] font-bold leading-none ${tier.text}`}>
          {result.score}
          <span className="text-2xl text-muted-foreground"> / 100</span>
        </p>
        <p className="pt-2 text-base font-bold">{tier.band}</p>
        <p className="pt-2 text-sm font-bold text-foreground">{verdict}</p>
      </div>

      {result.criticalFlag && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
          <p>Contains an ingredient Sláinte has classified as high concern.</p>
        </div>
      )}

      {result.reasons.length > 0 && (
        <ul className="space-y-2 text-sm text-muted-foreground">
          {result.reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2">
              <Minus className="mt-1.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}

    </section>
  );
}
