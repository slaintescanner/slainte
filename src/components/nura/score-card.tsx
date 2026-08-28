import { AlertTriangle, Minus } from "lucide-react";
import type { NuraScoreResult } from "@/services/score/types";

function scoreTone(score: number): { text: string; fill: string } {
  if (score >= 75) return { text: "text-risk-free", fill: "bg-risk-free" };
  if (score >= 50) return { text: "text-risk-low", fill: "bg-risk-low" };
  if (score >= 25) return { text: "text-risk-moderate", fill: "bg-risk-moderate" };
  return { text: "text-risk-high", fill: "bg-risk-high" };
}

function verdict(result: NuraScoreResult): string {
  if (result.criticalFlag) return "Avoid - contains a high concern ingredient.";
  switch (result.band) {
    case "Excellent":
    case "Very good":
      return "Good for you.";
    case "Good":
      return "Mostly good for you.";
    case "Consider":
      return "Be careful - check the additives.";
    default:
      return "Avoid - several risky additives.";
  }
}

export function ScoreCard({ result }: { result: NuraScoreResult }) {
  return (
    <section className="space-y-6 rounded-2xl border border-border bg-card p-8">
      <div className="text-center">
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Nura Score
        </h2>
        <p className={`pt-2 text-[4.5rem] font-bold leading-none ${scoreTone(result.score).text}`}>
          {result.score}
          <span className="text-2xl text-muted-foreground"> / 100</span>
        </p>
        <p className="pt-2 text-base font-bold">{result.band}</p>
        <p className="pt-2 text-sm font-bold text-foreground">{verdict(result)}</p>
      </div>

      {result.criticalFlag && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
          <p>Contains an ingredient Nura has classified as high concern.</p>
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

      <p className="text-center text-xs text-muted-foreground">
        Calculated with deterministic rules based on the updated Nutri-Score nutrient profile plus
        Nura's ingredient and quality layers. Decision support, not medical advice.
      </p>
    </section>
  );
}
