import { Barcode, CircleX, Gauge, Leaf, Lightbulb, ThumbsUp, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SCORE_BANDS } from "@/services/score/thresholds";
import { Reveal, Section, SectionHeading } from "./section";
import { Mascot } from "./mascot";

const steps: Array<{ number: string; title: string; copy: string; icon: LucideIcon }> = [
  { number: "01", title: "Scan", copy: "Point your phone at a product.", icon: Barcode },
  { number: "02", title: "Score", copy: "Sláinte gives it a score from 0 to 100.", icon: Gauge },
  { number: "03", title: "Understand", copy: "See what matters and why.", icon: Lightbulb },
];

const widths = ["100%", "72%", "48%", "26%"];
const tones = ["bg-accent", "bg-accent/70", "bg-accent/45", "bg-primary/25"];
const bandIcons: LucideIcon[] = [Leaf, ThumbsUp, TriangleAlert, CircleX];
const bandIconTones = [
  "bg-accent/15 text-accent-foreground",
  "bg-accent/10 text-accent-foreground/80",
  "bg-primary/10 text-primary/70",
  "bg-primary/15 text-primary",
];

const levels = SCORE_BANDS.map((entry, index) => ({
  range: entry.range,
  label: entry.band,
  width: widths[index]!,
  tone: tones[index]!,
  icon: bandIcons[index]!,
  iconTone: bandIconTones[index]!,
}));

export function Steps() {
  return (
    <Section tone="card" className="relative overflow-hidden">
      <SectionHeading
        title="One scan. One score."
        copy="Scan a product and get an instant Sláinte Score from 0 to 100."
      />
      <Mascot
        character="apple"
        size={104}
        className="absolute right-8 top-8 hidden lg:block"
      />
      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal key={step.number} delay={index * 90} className="h-full">
            <div className="flex h-full flex-col items-center rounded-3xl bg-surface p-7 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/12 text-accent-foreground">
                <step.icon className="h-7 w-7" strokeWidth={2.2} />
              </span>
              <span className="mt-4 text-sm font-extrabold tracking-[0.2em] text-accent-foreground/70">
                {step.number}
              </span>
              <h3 className="mt-3 text-2xl font-extrabold text-primary">{step.title}</h3>
              <p className="mt-4 text-sm leading-snug text-muted-foreground">{step.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mx-auto mt-14 max-w-3xl space-y-3">
        {levels.map((level, index) => (
          <Reveal key={level.label} delay={index * 80}>
            <div className="rounded-3xl bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${level.iconTone}`}
                  >
                    <level.icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <span className="text-sm font-extrabold tracking-[0.16em] text-muted-foreground">
                    {level.range}
                  </span>
                </span>
                <span className="text-2xl font-extrabold text-primary">{level.label}</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-card">
                <div className={`h-full rounded-full ${level.tone}`} style={{ width: level.width }} />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
