import { SCORE_BANDS } from "@/services/score/thresholds";
import { Reveal, Section, SectionHeading } from "./section";

const widths = ["100%", "72%", "48%", "26%"];
const tones = ["bg-accent", "bg-accent/70", "bg-accent/45", "bg-primary/25"];

const levels = SCORE_BANDS.map((entry, index) => ({
  range: entry.range,
  label: entry.band,
  width: widths[index]!,
  tone: tones[index]!,
}));

export function ScoreScale() {
  return (
    <Section tone="card">
      <SectionHeading title="A score you can understand." />
      <div className="mx-auto mt-12 max-w-3xl space-y-3">
        {levels.map((level, index) => (
          <Reveal key={level.label} delay={index * 80}>
            <div className="rounded-3xl bg-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-extrabold tracking-[0.16em] text-muted-foreground">
                  {level.range}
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
