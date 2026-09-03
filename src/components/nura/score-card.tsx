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
    </section>
  );
}
