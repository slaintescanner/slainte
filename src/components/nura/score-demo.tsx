import { Beaker, Box, Leaf } from "lucide-react";
import { Reveal, Section } from "./section";
import allreal from "@/assets/packs/allreal.webp.asset.json";
import flahavans from "@/assets/packs/flahavans.webp.asset.json";
import fulfil from "@/assets/packs/fulfil.webp.asset.json";
import glenisk from "@/assets/packs/glenisk.webp.asset.json";
import krave from "@/assets/packs/krave.webp.asset.json";
import naturevalley from "@/assets/packs/naturevalley.webp.asset.json";

const products = [
  { name: "Kellogg's Krave Milk Chocolate", score: 24, img: krave.url },
  { name: "Fulfil Chocolate Brownie", score: 24, img: fulfil.url },
  { name: "Nature Valley Protein Peanut", score: 45, img: naturevalley.url },
  { name: "Glenisk Raspberry Organic Yogurt", score: 64, img: glenisk.url },
  { name: "All Real Almond Vanilla", score: 74, img: allreal.url },
  { name: "Flahavan's Organic Porridge Oats", score: 92, img: flahavans.url },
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
            <span className="rounded-2xl bg-surface px-4">And every score has a reason.</span>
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
              <li key={p.name} className="grid grid-cols-[3.5rem_minmax(0,7rem)_1fr_2.5rem] items-center gap-3 sm:grid-cols-[4.5rem_minmax(0,11rem)_1fr_2.5rem] sm:gap-4">
                <img src={p.img} alt="" loading="lazy" width={72} height={48} className="h-12 w-full object-contain" />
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

      <div className="mt-8 grid items-start gap-x-12 gap-y-10 lg:grid-cols-2">
        <Reveal className="lg:-mt-16">
          <div className="relative mx-auto flex max-w-xl items-end pt-8">
            <img src={krave.url} alt="Kellogg's Krave Milk Chocolate cereal box" loading="lazy" width={268} height={360} className="relative z-0 w-36 shrink-0 drop-shadow-xl sm:w-48" />
            <div className="relative z-10 -ml-4 mb-2 min-w-0 flex-1 rounded-3xl bg-card p-5 shadow-lift">
            <p className="absolute -right-3 -top-7 z-20 rounded-2xl bg-[#fde8e6] px-4 py-1.5 text-3xl font-extrabold text-risk-high shadow-lift">
              24<span className="text-lg text-primary">/100</span>
            </p>
            <ul className="divide-y divide-border">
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
          </div>
        </Reveal>
        <Reveal className="lg:pt-12">
          <h3 className="text-2xl font-extrabold text-primary sm:text-4xl">Every red flag has a reason</h3>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            See the nutrition and ingredients behind the score, with simple explanations of what
            they are and why they matter.
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
