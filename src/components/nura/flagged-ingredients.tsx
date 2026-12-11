import { useState } from "react";
import { Check, Pause, Play, Search } from "lucide-react";
import { Reveal, Section } from "./section";

const points = [
  {
    title: "See the red flags right away.",
    copy: "Sláinte points out controversial additives, artificial ingredients and ultra-processed foods.",
  },
  {
    title: "Know why it’s flagged.",
    copy: "Every explanation is short and simple. No nutrition degree needed.",
  },
  {
    title: "Find cleaner options.",
    copy: "Get swaps you can actually find and buy.",
  },
];

const leftColumn = ["Aspartame", "TBHQ", "Sucralose", "Blue 1", "Red 40", "Yellow 5"];
const rightColumn = ["Yellow 6", "Red 3", "Acesulfame K", "Polysorbate 80", "Titanium dioxide", "Potassium bromate"];

function Column({ items, direction }: { items: string[]; direction: "up" | "down" }) {
  return (
    <div className={`slainte-flag-track flex flex-col ${direction === "up" ? "slainte-flag-up" : "slainte-flag-down"}`}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1} className="flex flex-col gap-3 pb-3">
          {items.map((name) => (
            <li key={`${copy}-${name}`} className="flex min-h-14 shrink-0 items-center gap-3 rounded-full bg-card px-4 py-3 shadow-soft sm:px-6">
              <span className="slainte-flag-dot size-3 shrink-0 rounded-full bg-risk-high" aria-hidden="true" />
              <span className="text-xs font-bold leading-tight text-foreground sm:text-base">{name}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export function FlaggedIngredients() {
  const [paused, setPaused] = useState(false);

  return (
    <Section className="overflow-hidden" id="ingredient-insights">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-linear-to-br from-surface/70 via-background to-surface px-6 pt-10 pb-16 sm:px-12 sm:pt-14 sm:pb-20">
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full text-risk-free/15" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" d="M0 30C150 0 180 100 330 65S540 100 700 65S900 5 1030 35S1150 20 1200 0V80H0Z" />
        </svg>
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-risk-free/10 px-5 py-2.5 text-xs font-extrabold tracking-wide text-primary sm:text-sm">
              <Search className="size-5" aria-hidden="true" /> INGREDIENT INSIGHTS
            </p>
            <h2 className="mt-7 text-3xl font-extrabold leading-[1.12] text-primary sm:text-5xl">
              Spot the ingredients<br />
              <span className="mt-2 inline-block rounded-xl bg-risk-free/15 px-2 pb-1">you’d rather avoid</span>
            </h2>
            <ul className="mt-8 space-y-6">
              {points.map((point) => (
                <li key={point.title} className="flex gap-4">
                  <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-full bg-risk-free/20 text-primary">
                    <Check className="size-5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                    <strong className="font-extrabold text-primary">{point.title}</strong>{" "}{point.copy}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <div className="relative">
              <div className="absolute -top-8 right-1 flex rotate-12 items-end gap-2 text-primary" aria-hidden="true">
                <span className="h-7 w-1.5 -rotate-6 rounded-full bg-risk-free/70" />
                <span className="h-9 w-1.5 rotate-12 rounded-full bg-primary" />
                <span className="h-6 w-1.5 rotate-45 rounded-full bg-primary" />
              </div>
              <div className="rounded-[2.5rem] border-4 border-card/80 bg-card/40 p-4 shadow-lift sm:p-6">
                <div className="slainte-flag-panel h-[25rem] overflow-hidden" data-testid="ingredient-cycle" data-paused={paused} aria-label="Ingredient flag examples">
                  <div className="grid grid-cols-2 gap-3 sm:gap-5">
                    <Column items={leftColumn} direction="up" />
                    <Column items={rightColumn} direction="down" />
                  </div>
                </div>
              </div>
              <button type="button" onClick={() => setPaused(!paused)} className="mx-auto mt-4 flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary">
                {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
                {paused ? "Play ingredient cycle" : "Pause ingredient cycle"}
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
