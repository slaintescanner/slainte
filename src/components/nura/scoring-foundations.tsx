import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, FlaskConical, Layers3, ShieldCheck, Utensils } from "lucide-react";
import { SCORE_BANDS } from "@/services/score/thresholds";
import { Reveal, Section } from "./section";

const foundations = [
  { name: "Nutri-Score", label: "Nutrition", detail: "The 2023 nutrient profiling model informs the nutrition part of the score.", icon: Utensils },
  { name: "EFSA", label: "Ingredient safety", detail: "Published food safety assessments provide context for ingredient concerns.", icon: FlaskConical },
  { name: "NOVA", label: "Processing", detail: "Four processing groups help distinguish simple foods from ultra-processed products.", icon: Layers3 },
  { name: "EU food rules", label: "Labels & additives", detail: "European rules give context for permitted additives and required label warnings.", icon: ShieldCheck },
];

export function ScoringFoundations() {
  return (
    <Section id="scoring-foundations">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] text-primary">
          <BookOpen className="size-4" aria-hidden="true" /> Behind the Sláinte Score
        </p>
        <h2 className="mt-6 text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
          A clear score.<br />
          <span className="mt-2 inline-block rounded-2xl bg-surface px-3 pb-1">A method you can read.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Sláinte brings nutrition, ingredient safety and processing together using published models and food safety guidance. Here’s what informs the result.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {foundations.map(({ name, label, detail, icon: Icon }, index) => (
          <Reveal key={name} delay={index * 80} className="h-full">
            <div className="flex h-full flex-col rounded-[1.75rem] border border-border/60 bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-surface text-primary">
                  <Icon className="size-6" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold text-muted-foreground">0{index + 1}</span>
              </div>
              <h3 className="mt-6 text-2xl font-extrabold tracking-tight text-primary">{name}</h3>
              <p className="mt-1 text-sm font-bold text-primary">{label}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8 rounded-[2rem] border border-border/50 bg-surface/60 px-5 py-8 sm:px-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">The Sláinte scale</p>
            <h3 className="mt-2 text-xl font-extrabold text-primary">From 0 to 100. Higher is better.</h3>
          </div>
          <p className="text-sm text-muted-foreground">Four bands to make the result easy to read.</p>
        </div>
        <div className="mt-7 flex h-3 overflow-hidden rounded-full" aria-hidden="true">
          {[...SCORE_BANDS].reverse().map((band) => <span key={band.band} className={`flex-1 ${band.fill}`} />)}
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {[...SCORE_BANDS].reverse().map((band) => (
            <div key={band.band} className="text-center">
              <p className="text-sm font-extrabold text-primary sm:text-lg">{band.min} to {band.max}</p>
              <p className="mt-1 text-xs font-semibold text-muted-foreground sm:text-sm">{band.band}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="mt-8 text-center">
        <Link to="/methodology" search={{ category: "food" }} className="inline-flex items-center justify-center gap-3 rounded-full bg-primary px-7 py-4 text-sm font-bold text-primary-foreground shadow-soft transition-colors hover:bg-primary/90">
          See how Sláinte scores food <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <p className="mx-auto mt-5 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          Sláinte’s score is our own interpretation, with published weights and category limits. It is not an official Nutri-Score rating or an endorsement by any of these organisations.
        </p>
      </Reveal>
    </Section>
  );
}