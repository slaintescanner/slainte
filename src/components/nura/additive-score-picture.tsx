import { Link } from "@tanstack/react-router";
import { ArrowRight, Calculator, ChevronDown, Leaf, PackageCheck } from "lucide-react";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";

const pillars = [
  { name: "Nutrition", weight: SCORE_WEIGHTS.nutrition, copy: "Sugar, salt, saturated fat and energy, balanced against fibre, protein and plant content." },
  { name: "Ingredients", weight: SCORE_WEIGHTS.ingredients, copy: "Additives, artificial sweeteners and ingredients that deserve a closer look." },
  { name: "Processing", weight: SCORE_WEIGHTS.quality, copy: "How processed a food is, alongside other quality signals." },
];
const nutrients = [
  { name: "Energy", width: 84 }, { name: "Sugar", width: 57 },
  { name: "Saturates", width: 33 }, { name: "Salt", width: 18 }, { name: "Fibre", width: 48 },
];
const examples = [
  { name: "E300 (Ascorbic acid)", tone: "bg-risk-free" },
  { name: "E322 (Lecithins)", tone: "bg-risk-low" },
  { name: "E250 (Sodium nitrite)", tone: "bg-risk-high" },
];
const levels = ["bg-risk-free/20", "bg-risk-low/20", "bg-risk-moderate/25", "bg-risk-high/20"];
const notes = [
  { icon: Leaf, title: "Independent scoring", copy: "Brands cannot buy a better score." },
  { icon: Calculator, title: "Transparent methodology", copy: "See how your score is calculated." },
  { icon: PackageCheck, title: "Check the packaging", copy: "Always check the pack, especially if you have an allergy." },
];

export function AdditiveScorePicture() {
  return (
    <section className="bg-background px-5 pb-16 pt-6 sm:px-8 sm:pb-24" aria-labelledby="score-picture-title">
      <div className="mx-auto max-w-6xl" data-testid="score-picture">
        <div className="text-center">
          <h2 id="score-picture-title" className="text-4xl font-extrabold leading-tight tracking-tight text-primary sm:text-5xl">
            Additives are only part of the <span className="rounded-xl bg-surface px-2">picture.</span>
          </h2>
        </div>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0 sm:mt-16">
          {pillars.map((pillar, index) => (
            <div key={pillar.name} className="min-w-0 text-center md:px-6 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-border lg:px-8">
              <div className="relative mx-auto flex h-44 max-w-sm items-center rounded-[1.75rem] border border-border bg-card px-5 shadow-soft">
                <span className="absolute -top-5 right-5 rounded-full bg-surface px-5 py-2 text-2xl font-extrabold text-primary">{Math.round(pillar.weight * 100)}%</span>
                {index === 0 ? (
                  <div className="w-full space-y-2.5" aria-hidden="true">
                    {nutrients.map((nutrient) => <div key={nutrient.name} className="grid grid-cols-[5rem_1fr] items-center gap-3 text-left text-xs font-semibold text-primary"><span>{nutrient.name}</span><span className="h-2.5 overflow-hidden rounded-full bg-surface"><span className="block h-full rounded-full bg-accent" style={{ width: `${nutrient.width}%` }} /></span></div>)}
                  </div>
                ) : index === 1 ? (
                  <div className="w-full divide-y divide-border" aria-hidden="true">
                    {examples.map((example) => <div key={example.name} className="flex items-center gap-2 py-3 text-left text-xs font-semibold text-primary"><span className={`size-3 shrink-0 rounded-full ${example.tone}`} /><span className="flex-1">{example.name}</span><ChevronDown className="size-4 shrink-0" /></div>)}
                  </div>
                ) : (
                  <div className="w-full" aria-hidden="true">
                    <div className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">NOVA groups</div>
                    <div className="grid grid-cols-4 gap-2">{levels.map((tone, level) => <span key={tone} className={`flex h-14 items-center justify-center rounded-xl text-2xl font-extrabold text-primary ${tone}`}>{level + 1}</span>)}</div>
                  </div>
                )}
              </div>
              <h3 className="mt-7 text-3xl font-extrabold text-primary">{pillar.name}</h3>
              <p className="mx-auto mt-3 max-w-xs text-base leading-relaxed text-muted-foreground">{pillar.copy}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <p className="text-xs leading-relaxed text-muted-foreground">Starting weights for the food score. Category rules and score limits also apply. Graphics are illustrative.</p>
          <Link to="/methodology" search={{ category: "food" }} className="mt-5 inline-flex items-center gap-3 rounded-lg text-base font-bold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-lg">
            Explore our scoring methodology <ArrowRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 border-t border-border pt-8 md:grid-cols-3 md:gap-8">
          {notes.map(({ icon: Icon, title, copy }) => <div key={title} className="flex items-start gap-4"><Icon className="size-8 shrink-0 text-primary" strokeWidth={1.7} aria-hidden="true" /><p className="text-sm leading-relaxed text-muted-foreground"><strong className="block text-base font-extrabold text-primary">{title}</strong>{copy}</p></div>)}
        </div>
      </div>
    </section>
  );
}