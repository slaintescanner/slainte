import type { Concern } from "@/services/score/types";

const RISK_FILL: Record<Concern, string> = {
  high: "bg-risk-high",
  moderate: "bg-risk-moderate",
  low: "bg-risk-low",
  none: "bg-risk-free",
};

const RISK_LABEL: Record<Concern, string> = {
  high: "High",
  moderate: "Moderate",
  low: "Low",
  none: "No concern",
};

function Frame({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-6">
      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-8">
        <h3 className="text-lg font-extrabold text-primary sm:text-xl">{title}</h3>
        <div className="mt-5">{children}</div>
        {note ? <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{note}</p> : null}
      </div>
    </section>
  );
}

/** Horizontal bars: how many points each risk level costs. */
export function RiskCostChart({ costs, title = "Points off per ingredient" }: { costs: Record<Concern, number>; title?: string }) {
  const max = Math.max(...Object.values(costs), 1);
  const order: Concern[] = ["high", "moderate", "low", "none"];
  return (
    <Frame title={title} note="These are the full costs. Position on the label and repeats can make them smaller.">
      <ul className="space-y-3">
        {order.map((c) => (
          <li key={c} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-sm">
            <span className="font-bold text-foreground">{RISK_LABEL[c]}</span>
            <span className="h-4 overflow-hidden rounded-full bg-muted">
              <span
                className={`block h-full rounded-full ${RISK_FILL[c]}`}
                style={{ width: `${costs[c] === 0 ? 2 : (costs[c] / max) * 100}%` }}
              />
            </span>
            <span className="text-right font-extrabold tabular-nums text-primary">{costs[c] === 0 ? "0" : `−${costs[c]}`}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/** Columns for label position weighting (cosmetics). */
export function PositionWeightChart() {
  const cols = [
    { label: "Places 1–5", weight: 100 },
    { label: "Places 6–10", weight: 85 },
    { label: "Place 11 on", weight: 70 },
  ];
  return (
    <Frame
      title="Where an ingredient sits on the label"
      note="A moderate ingredient in third place costs 12 points. The same ingredient in fifteenth place costs about 8."
    >
      <div className="flex h-44 items-end justify-around gap-4">
        {cols.map((col) => (
          <div key={col.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-sm font-extrabold tabular-nums text-primary">{col.weight}%</span>
            <span className="w-full max-w-24 rounded-t-2xl bg-primary" style={{ height: `${col.weight}%` }} />
            <span className="text-center text-xs font-bold text-muted-foreground">{col.label}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** Repeats fade: 1st 100%, 2nd–3rd 30%, 4th+ 10%. */
export function RepeatDampingChart({ example }: { example: string }) {
  const steps = [100, 30, 30, 10, 10];
  return (
    <Frame title="Repeats of the same kind count for less" note={example}>
      <div className="flex items-end gap-3">
        {steps.map((w, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs font-bold tabular-nums text-muted-foreground">{w}%</span>
            <span className="h-24 w-full max-w-16 overflow-hidden rounded-2xl bg-muted flex items-end">
              <span className="block w-full bg-risk-low" style={{ height: `${w}%` }} />
            </span>
            <span className="text-xs font-bold text-foreground">{i + 1}{i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

const BANDS = [
  { from: 0, to: 24, label: "Bad", fill: "bg-risk-high" },
  { from: 25, to: 49, label: "Poor", fill: "bg-risk-moderate" },
  { from: 50, to: 74, label: "Good", fill: "bg-risk-low" },
  { from: 75, to: 100, label: "Excellent", fill: "bg-risk-free" },
];

/** The 0–100 scale with cap lines drawn on it. */
export function ScoreCapsChart({ caps }: { caps: { value: number; label: string }[] }) {
  return (
    <Frame
      title="Limits a score cannot pass"
      note="However clean the rest of the label is, a product that hits one of these rules stays at or below the line."
    >
      <div className="relative pt-2">
        <div className="flex h-5 overflow-hidden rounded-full">
          {BANDS.map((b) => (
            <span key={b.label} className={b.fill} style={{ width: `${b.to - b.from + 1}%` }} />
          ))}
        </div>
        <div className="mt-1 flex text-xs font-bold text-muted-foreground">
          {BANDS.map((b) => (
            <span key={b.label} style={{ width: `${b.to - b.from + 1}%` }} className="text-center">
              {b.label}
            </span>
          ))}
        </div>
        <ul className="mt-5 space-y-3">
          {caps.map((cap) => (
            <li key={cap.label} className="text-sm">
              <div className="relative h-3 rounded-full bg-muted">
                <span className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${cap.value}%` }} />
              </div>
              <p className="mt-1.5 text-foreground">
                <strong className="tabular-nums text-primary">{cap.value} max:</strong> {cap.label}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

/** Stacked bar of a real label's ingredients by risk level, plus its final score on the scale. */
export function LabelBreakdown({
  title,
  counts,
  unrated,
  score,
  cap,
}: {
  title: string;
  counts: Record<Concern, number>;
  unrated: number;
  score: number;
  cap?: number | undefined;
}) {
  const order: Concern[] = ["high", "moderate", "low", "none"];
  const total = order.reduce((n, c) => n + counts[c], 0) + unrated;
  return (
    <Frame title={title}>
      <div className="flex h-6 overflow-hidden rounded-full bg-muted">
        {order.map((c) =>
          counts[c] > 0 ? (
            <span key={c} className={RISK_FILL[c]} style={{ width: `${(counts[c] / total) * 100}%` }} />
          ) : null,
        )}
        {unrated > 0 ? <span className="bg-border" style={{ width: `${(unrated / total) * 100}%` }} /> : null}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {order.map((c) =>
          counts[c] > 0 ? (
            <li key={c} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${RISK_FILL[c]}`} />
              {RISK_LABEL[c]}: <strong className="tabular-nums">{counts[c]}</strong>
            </li>
          ) : null,
        )}
        {unrated > 0 ? (
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-border" />
            Not rated yet: <strong className="tabular-nums">{unrated}</strong>
          </li>
        ) : null}
      </ul>

      <div className="relative mt-8">
        <div className="flex h-3 overflow-hidden rounded-full">
          {BANDS.map((b) => (
            <span key={b.label} className={b.fill} style={{ width: `${b.to - b.from + 1}%` }} />
          ))}
        </div>
        {cap !== undefined ? (
          <span className="absolute -top-2 h-7 w-0.5 bg-foreground" style={{ left: `${cap}%` }} aria-hidden />
        ) : null}
        <span
          className="absolute -top-3 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full border-2 border-card bg-primary text-xs font-extrabold text-primary-foreground shadow-soft"
          style={{ left: `${score}%` }}
        >
          {score}
        </span>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        {cap !== undefined ? `The black line is the ${cap} limit this label hits. ` : ""}
        The circle is the final score, from the same code the product page uses.
      </p>
    </Frame>
  );
}
