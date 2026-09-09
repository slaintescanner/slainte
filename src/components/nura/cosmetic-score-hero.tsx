import { CircleCheck } from "lucide-react";
import { bandFor } from "@/services/score/thresholds";
import type { CosmeticScoreResult } from "@/services/score/cosmeticScore";

/** Score panel for personal-care products, scored on the label alone. */
export function CosmeticScoreHero({ result }: { result: CosmeticScoreResult }) {
  const tier = bandFor(result.score);

  return (
    <section className="rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-7">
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
          <p className={`pt-1 text-2xl font-bold tracking-tight ${tier.text}`}>{tier.band}</p>
          <p className="flex items-center justify-center gap-2 pt-1 text-sm text-muted-foreground sm:justify-start">
            <CircleCheck className={`h-4 w-4 shrink-0 ${tier.text}`} aria-hidden />
            {tier.verdict}
          </p>
          <ul className="space-y-1 pt-3 text-sm text-muted-foreground">
            {result.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <p className="pt-3 text-xs text-muted-foreground">
            Scored on the ingredient list, the way personal-care products are judged. There is no
            nutrition panel on a wash.
          </p>
        </div>
      </div>
    </section>
  );
}
