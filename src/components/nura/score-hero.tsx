import { CircleCheck, TriangleAlert } from "lucide-react";
import { CRITICAL_VERDICT, bandFor } from "@/services/score/thresholds";
import type { SláinteScoreResult } from "@/services/score/types";

export type ScoreHighlight = { label: string; concern: "good" | "neutral" };

export function ScoreHero({
  result,
  highlights,
  oneLiner,
}: {
  result: SláinteScoreResult;
  highlights: ScoreHighlight[];
  /** Product-specific headline sentence; falls back to the band verdict. */
  oneLiner?: string | undefined;
}) {
  const tier = bandFor(result.score);
  const critical = result.criticalFlag;
  // With a high-concern ingredient the warning gets its own labelled box, so the
  // band never sits next to "Avoid" on the same line.
  const verdict = critical ? null : (oneLiner ?? tier.verdict);
  const highNames = [
    ...new Set(
      result.flaggedIngredients.filter((item) => item.concern === "high").map((item) => item.ingredient),
    ),
  ];
  const warning =
    oneLiner && oneLiner !== CRITICAL_VERDICT ? oneLiner : CRITICAL_VERDICT;

  return (
    <section className="rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-7">
        <div
          className={`flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-[6px] ${tier.ring} ${tier.soft}`}
        >
          <p className={`text-4xl font-bold leading-none ${tier.text}`}>{result.score}</p>
          <p className="pt-0.5 text-xs font-bold text-muted-foreground">/100</p>
        </div>

        <div className="min-w-0 flex-1 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Sláinte Score
          </p>
          {result.culinaryPaste ? (
            <p className="inline-flex rounded-full border border-border bg-muted px-3 py-1 text-xs font-bold text-foreground mt-2">
              Culinary paste
            </p>
          ) : null}
          <p className={`pt-1 text-2xl font-bold tracking-tight ${tier.text}`}>{tier.band}</p>
          {verdict ? (
            <p className="flex items-center justify-center gap-2 pt-1 text-sm text-muted-foreground sm:justify-start">
              <CircleCheck className={`h-4 w-4 shrink-0 ${tier.text}`} aria-hidden />
              <span className="font-semibold text-foreground">{verdict}</span>
            </p>
          ) : null}

          {highlights.length > 0 ? (
            <ul className="flex flex-wrap justify-center gap-2 pt-4 sm:justify-start">
              {highlights.map((item) => (
                <li
                  key={item.label}
                  className={`rounded-xl border border-border px-3 py-2 text-xs font-bold ${
                    item.concern === "good" ? "bg-risk-free/10 text-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {item.label}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {critical ? (
        <div
          role="note"
          className="mt-5 rounded-2xl border border-risk-high/40 bg-risk-high/10 px-4 py-3 text-left"
        >
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-risk-high">
            <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden />
            High-concern ingredient warning
          </p>
          <p className="pt-1 text-sm font-semibold text-foreground">{warning}</p>
          {highNames.length > 0 ? (
            <p className="pt-1 text-xs text-muted-foreground">Flagged: {highNames.join(", ")}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
