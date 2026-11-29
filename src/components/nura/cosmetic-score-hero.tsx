import { CircleCheck } from "lucide-react";
import { bandFor } from "@/services/score/thresholds";
import type { CosmeticScoreResult } from "@/services/score/cosmeticScore";
import type { ScoreBand } from "@/services/score/types";

/** Cleaning products are not eaten or left on skin, so they get their own line. */
const HOUSEHOLD_VERDICT: Record<ScoreBand, string> = {
  Excellent: "Few ingredients of concern for a cleaning product.",
  Good: "A reasonable choice, with a couple of ingredients to note.",
  Poor: "Several ingredients here are worth handling with care.",
  Bad: "Harsh ingredients. Use gloves and ventilate the room.",
};

/** Score panel for personal-care and household products, scored on the label alone. */
export function CosmeticScoreHero({
  result,
  household = false,
  supplement = false,
  electrolyte = false,
  oneLiner,
}: {
  result: CosmeticScoreResult;
  household?: boolean;
  supplement?: boolean;
  electrolyte?: boolean;
  /** Product-specific headline sentence; falls back to the band verdict. */
  oneLiner?: string | undefined;
}) {
  const tier = bandFor(result.score);
  const verdict = oneLiner ?? (household ? HOUSEHOLD_VERDICT[tier.band] : tier.verdict);

  return (
    <section className="@container rounded-3xl border border-border bg-card px-5 py-6 sm:px-7">
      <div className="flex flex-col items-center gap-6 @md:flex-row @md:gap-7">
        <div
          className={`flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-[6px] ${tier.ring} ${tier.soft}`}
        >
          <p className={`text-4xl font-bold leading-none ${tier.text}`}>{result.score}</p>
          <p className="pt-0.5 text-xs font-bold text-muted-foreground">/100</p>
        </div>

        <div className="min-w-0 flex-1 text-center @md:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Sláinte Score
          </p>
          <p className={`pt-1 text-2xl font-bold tracking-tight ${tier.text}`}>{tier.band}</p>
          <p className="flex items-center justify-center gap-2 pt-1 text-sm text-muted-foreground @md:justify-start">
            <CircleCheck className={`h-4 w-4 shrink-0 ${tier.text}`} aria-hidden />
            <span className="font-semibold text-foreground">{verdict}</span>
          </p>
          <ul className="space-y-1 pt-3 text-sm text-muted-foreground">
            {result.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <p className="pt-3 text-xs text-muted-foreground">
            {electrolyte
              ? "Scored on the ingredient list: the mineral salts, the form each mineral comes in, and any fillers or sweeteners around them."
              : supplement
              ? "Scored on the ingredient list: what surrounds the vitamin or oil, and the form each nutrient comes in."
              : household
              ? "Scored on the ingredient list, the way cleaning products are judged. There is no nutrition panel on a cleaner."
              : "Scored on the ingredient list, the way personal-care products are judged. There is no nutrition panel on a wash."}
          </p>
        </div>
      </div>
    </section>
  );
}
