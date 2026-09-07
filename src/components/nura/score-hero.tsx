import { CRITICAL_VERDICT, bandFor } from "@/services/score/thresholds";
import type { SláinteScoreResult } from "@/services/score/types";

/**
 * The score is the anchor of the page. Colour, band and verdict all come from
 * the existing threshold table: nothing here judges the product itself.
 */
export function ScoreHero({
  result,
  summary,
}: {
  result: SláinteScoreResult;
  summary: string[];
}) {
  const tier = bandFor(result.score);
  const verdict = result.criticalFlag ? CRITICAL_VERDICT : tier.verdict;

  return (
    <section className="flex flex-col items-center gap-6 rounded-3xl border border-border bg-card px-6 py-10">
      <h2 className="text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">
        Sláinte Score
      </h2>

      <div
        className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-[6px] ${tier.ring} ${tier.soft}`}
      >
        <p className={`text-[3.5rem] font-bold leading-none ${tier.text}`}>{result.score}</p>
        <p className="pt-1 text-sm font-bold text-muted-foreground">/ 100</p>
      </div>

      <div className="text-center">
        <p className={`text-lg font-bold uppercase tracking-[0.12em] ${tier.text}`}>{tier.band}</p>
        <p className="pt-2 text-sm font-bold text-foreground">{verdict}</p>
      </div>

      {summary.length > 0 ? (
        <ul className="flex flex-wrap justify-center gap-2">
          {summary.map((point) => (
            <li
              key={point}
              className="rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-foreground"
            >
              {point}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
