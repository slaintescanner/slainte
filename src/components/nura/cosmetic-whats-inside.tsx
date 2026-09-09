import type { CosmeticScoreResult } from "@/services/score/cosmeticScore";
import { summariseCosmetic } from "@/services/score/cosmeticSummary";
import type { Concern } from "@/services/score/types";
import { riskTone } from "./cosmetic-ingredients";

function toneFor(concern: Concern | "unrated"): string {
  if (concern === "unrated") return "bg-muted-foreground/40";
  return riskTone(concern).dot;
}

/** Summary of a personal-care label: the risk tally plus one plain sentence. */
export function CosmeticWhatsInside({ result }: { result: CosmeticScoreResult }) {
  const summary = summariseCosmetic(result);

  return (
    <section className="rounded-3xl border border-border bg-card px-4 py-4 sm:px-6">
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-muted-foreground">
        What&apos;s inside
      </h2>
      <p className="pt-1 text-sm font-bold">
        {summary.total} ingredient{summary.total === 1 ? "" : "s"} on the label
      </p>

      <ul className="pt-3">
        {summary.rows.map((row) => (
          <li
            key={row.label}
            className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-0"
          >
            <span className="flex items-center gap-2 text-sm font-bold">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${toneFor(row.concern)}`} aria-hidden />
              {row.label}
            </span>
            <span className="text-sm font-bold tabular-nums">{row.count}</span>
          </li>
        ))}
      </ul>

      <p className="pt-3 text-sm leading-snug text-muted-foreground">{summary.headline}</p>
    </section>
  );
}
