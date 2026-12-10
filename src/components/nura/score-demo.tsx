import { Beaker, Box, Leaf } from "lucide-react";
import { Reveal, Section } from "./section";

const products = [
  { name: "Kellogg's Krave Milk Chocolate", score: 24 },
  { name: "Fulfil Chocolate Brownie", score: 24 },
  { name: "Nature Valley Protein Peanut", score: 45 },
  { name: "Glenisk Raspberry Organic Yogurt", score: 64 },
  { name: "All Real Almond Vanilla", score: 74 },
  { name: "Flahavan's Organic Porridge Oats", score: 92 },
];

const flags = [
  { icon: Box, label: "Sugar", detail: "25 g per 100 g" },
  { icon: Beaker, label: "Colourants", detail: "Annatto norbixin, carotenes" },
  { icon: Leaf, label: "Emulsifier", detail: "Soy lecithin" },
];

function barColour(score: number) {
  if (score >= 75) return "bg-risk-free";
  if (score >= 50) return "bg-risk-low";
  if (score >= 25) return "bg-risk-moderate";
  return "bg-risk-high";
}

export function ScoreDemo() {
  return (
    <Section>
      <Reveal>
        <h2 className="text-center text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
          Every food gets a score.
          <span className="mt-2 block">
            <span className="rounded-2xl bg-surface px-4">Every score has a reason.</span>
          </span>
        </h2>
      </Reveal>

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <h3 className="text-2xl font-extrabold text-primary sm:text-4xl">A score out of 100</h3>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            Nutrition, ingredients and additives come together in one clear score, helping you
            understand the food you buy.
          </p>
        </Reveal>
        <Reveal>
          <ul className="space-y-5">
            {products.map((p) => (
              <li key={p.name} className="grid grid-cols-[minmax(0,9rem)_1fr_2.5rem] items-center gap-4 sm:grid-cols-[minmax(0,12rem)_1fr_2.5rem]">
                <span className="min-w-0 text-sm font-bold leading-snug text-primary">{p.name}</span>
                <span className="h-3 rounded-full bg-muted">
                  <span className={`block h-3 rounded-full ${barColour(p.score)}`} style={{ width: `${p.score}%` }} />
                </span>
                <span className="text-right text-xl font-extrabold tabular-nums text-primary">{p.score}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <div className="mt-20 grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto max-w-md rounded-3xl bg-card p-6 shadow-lift">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 font-extrabold text-primary">Kellogg's Krave Milk Chocolate</p>
              <p className="shrink-0 rounded-full bg-risk-high/10 px-3 py-1 font-extrabold text-risk-high">
                24<span className="text-sm text-muted-foreground">/100</span>
              </p>
            </div>
            <ul className="mt-5 divide-y divide-border">
              {flags.map((f) => (
                <li key={f.label} className="flex items-center gap-4 py-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface text-primary">
                    <f.icon className="size-5" />
                  </span>
                  <p className="min-w-0 text-sm text-primary">
                    <strong>{f.label}:</strong> {f.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal>
          <h3 className="text-2xl font-extrabold text-primary sm:text-4xl">Every flag has a reason</h3>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            See the nutrition and ingredients behind the score, with simple explanations of what
            they are and why they matter.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
