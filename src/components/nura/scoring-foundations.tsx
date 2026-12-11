import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import nutriScoreLogo from "@/assets/foundations/nutri-score.webp.asset.json";
import efsaLogo from "@/assets/foundations/efsa.webp.asset.json";
import whoLogo from "@/assets/foundations/who.webp.asset.json";
import { SCORE_BANDS } from "@/services/score/thresholds";
import { Reveal, Section } from "./section";

const foundations = [
  { name: "Nutri-Score", label: "Nutrition", detail: "The 2023 nutrient profiling model informs the nutrition part of the score.", logo: nutriScoreLogo, width: 538, height: 232 },
  { name: "EFSA", label: "Ingredient safety", detail: "Published food safety assessments provide context for ingredient concerns.", logo: efsaLogo, width: 720, height: 240 },
  { name: "WHO", label: "Health guidance", detail: "Public guidance on healthy diets, sugars and sweeteners provides wider health context.", logo: whoLogo, width: 427, height: 480 },
];

export function ScoringFoundations() {
  return (
    <Section id="scoring-foundations">
      <Reveal className="mx-auto max-w-3xl text-center">
        <h2 className="text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
          Scores based on guidance from leading health authorities
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {"\n"}
        </p>
      </Reveal>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {foundations.map(({ name, label, detail, logo, width, height }, index) => (
          <Reveal key={name} delay={index * 80} className="h-full">
            <div className="flex h-full flex-col rounded-[1.75rem] border border-border/60 bg-card p-6 shadow-soft">
              <div className="flex h-36 items-center justify-center rounded-2xl bg-card p-5">
                <img src={logo.url} alt={`${name} logo`} width={width} height={height} loading="lazy" className="max-h-28 w-auto max-w-full object-contain" />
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
          {"\n"}
        </p>
      </Reveal>
    </Section>
  );
}