import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "@/components/nura/product-image";
import { ProductScoreView } from "@/components/nura/product-score-view";
import { shortProductName } from "@/services/products/displayName";
import type { Product } from "@/services/products/types";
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
export function RiskCostChart({ costs, title = "Every product starts at 100. Each flagged ingredient takes points away" }: { costs: Record<Concern, number>; title?: string }) {
  const max = Math.max(...Object.values(costs), 1);
  const order: Concern[] = ["high", "moderate", "low", "none"];
  return (
    <Frame title={title} note="The worse the ingredient, the more points it takes away. A red one takes away 30, a green one takes away nothing. The final score is whatever is left.">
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
    { label: "Places 1 to 5", weight: 100 },
    { label: "Places 6 to 10", weight: 85 },
    { label: "Middle of list", weight: 70 },
    { label: "Bottom third", weight: 30 },
  ];
  return (
    <Frame
      title="Ingredients near the top of the list count more"
      note="Labels list ingredients from most to least down to 1%. Something in the top five takes away its full points. Ingredients in the bottom third count at 30%, reflecting the smaller amounts typically used there. For example, a moderate ingredient takes away 12 points near the top but about 4 near the bottom."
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

/** Repeats fade: 1st 100%, 2nd and 3rd 30%, 4th onwards 10%. */
export function RepeatDampingChart({ example }: { example: string }) {
  const steps = [100, 30, 30, 10, 10];
  return (
    <Frame title="Similar ingredients are not punished over and over" note={example}>
      <div className="flex items-end gap-3">
        {steps.map((w, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs font-bold tabular-nums text-muted-foreground">{w === 100 ? "Full" : `${w}%`}</span>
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

/** The 0 to 100 scale with cap lines drawn on it. */
export function ScoreCapsChart({ caps }: { caps: { value: number; label: string }[] }) {
  return (
    <Frame
      title="Some ingredients put a ceiling on the score"
      note="Each dark bar shows the highest score a product can get if it breaks that rule. Even if everything else on the label is fine, it cannot go past that number."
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
                Highest possible score <strong className="tabular-nums text-primary">{cap.value}</strong>, if it has {cap.label}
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
      <p className="mb-3 text-sm text-muted-foreground">Each coloured block is a share of the ingredients on this label, grouped by how worrying they are.</p>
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
        {cap !== undefined ? `The black line shows the ceiling of ${cap} this product hit. ` : ""}
        The circle shows where its final score of {score} lands: red is Bad, orange Poor, yellow Good, green Excellent.
      </p>
    </Frame>
  );
}

/** Plain summary at the top of every methodology tab. */
export function MethodologySummary({
  points,
  note,
}: {
  points: { label: string; text: string }[];
  note?: string | undefined;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 pb-6">
      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-8">
        <h2 className="text-xl font-extrabold text-primary sm:text-2xl">The short version</h2>
        <ul className="mt-4 space-y-3 text-base leading-relaxed text-foreground">
          {points.map((p) => (
            <li key={p.label}>
              <strong className="text-primary">{p.label}</strong> {p.text}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm font-bold text-foreground">What the colours mean</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[...BANDS].reverse().map((b) => (
            <div key={b.label} className="flex items-center gap-2 rounded-2xl bg-muted px-3 py-2 text-sm">
              <span className={`h-4 w-4 shrink-0 rounded-full ${b.fill}`} />
              <span>
                <strong>{b.label}</strong> {b.from} to {b.to}
              </span>
            </div>
          ))}
        </div>
        {note ? (
          <p className="mt-5 rounded-2xl bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">{note}</p>
        ) : null}
      </div>
    </section>
  );
}

/** Tap-to-open wrapper for the detailed tables. */
export function FullDetail({ children }: { children: React.ReactNode }) {
  return (
    <details className="group mx-auto max-w-4xl px-4 py-4">
      <summary className="cursor-pointer list-none rounded-full border border-border bg-card px-6 py-4 text-center text-sm font-bold text-primary shadow-soft">
        <span className="group-open:hidden">Show the full detail</span>
        <span className="hidden group-open:inline">Hide the full detail</span>
      </summary>
      <div className="-mx-4">{children}</div>
    </details>
  );
}

export interface CompareSide {
  product: Product;
}

/** A good and a bad product from the same shelf, shown exactly as the app shows a scan. */
export function GoodVsBad({ title, intro, good, bad }: { title: string; intro: string; good: CompareSide; bad: CompareSide }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const go = (to: number) => {
    const el = rail.current;
    const card = el?.children[to] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = rail.current;
    if (!el) return;
    setIndex(el.scrollLeft > el.scrollWidth / 4 ? 1 : 0);
  };
  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">{title}</h2>
      <p className="mt-2 text-base leading-relaxed text-muted-foreground">{intro}</p>
      <div className="mt-5 flex items-center justify-between gap-3 md:hidden">
        <p className="text-sm font-bold text-muted-foreground">{index === 0 ? "Better choice" : "Poor choice"} · {index + 1} of 2</p>
        <div className="flex gap-2">
          <button type="button" aria-label="Show better choice" onClick={() => go(0)} disabled={index === 0} className="rounded-full border border-border p-2 text-primary disabled:opacity-40">
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" aria-label="Show poor choice" onClick={() => go(1)} disabled={index === 1} className="rounded-full border border-border p-2 text-primary disabled:opacity-40">
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
      <div
        ref={rail}
        onScroll={onScroll}
        className="-mx-4 mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0"
      >
        {[
          { side: good, tag: "Better choice" },
          { side: bad, tag: "Poor choice" },
        ].map(({ side, tag }) => (
          <article key={side.product.id} className="w-[88%] shrink-0 snap-center rounded-[2rem] border border-border bg-background p-4 shadow-soft sm:p-5 md:w-auto">
            <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-bold text-primary">{tag}</span>
            <header className="mt-4 space-y-3 text-center">
              <ProductImage
                src={side.product.imageUrl}
                alt={side.product.name}
                showLabel
                className="mx-auto h-32 w-32 rounded-2xl border border-border p-3"
              />
              <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight">{shortProductName(side.product)}</h3>
                {side.product.brand ? <p className="text-sm font-bold text-muted-foreground">{side.product.brand}</p> : null}
              </div>
            </header>
            <div className="mt-4">
              <ProductScoreView product={side.product} preview />
            </div>
          </article>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">This is exactly what you would see after scanning each one. Both are scored on the real label.</p>
    </section>
  );
}
