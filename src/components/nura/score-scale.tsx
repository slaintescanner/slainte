import { Reveal, Section, SectionHeading } from "./section";

const levels = [
  { range: "90 to 100", label: "Excellent", width: "100%", tone: "bg-accent" },
  { range: "75 to 89", label: "Good", width: "78%", tone: "bg-accent/70" },
  { range: "50 to 74", label: "Okay", width: "55%", tone: "bg-accent/45" },
  { range: "0 to 49", label: "Poor", width: "30%", tone: "bg-primary/25" },
];

export function ScoreScale() {
  return (
    <Section tone="card">
      <SectionHeading title="A score you can understand." />
      <div className="mx-auto mt-16 max-w-4xl space-y-4">
        {levels.map((level, index) => (
          <Reveal key={level.label} delay={index * 80}>
            <div className="rounded-[2rem] bg-surface p-7 sm:p-9">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="text-xl font-extrabold tracking-[0.16em] text-muted-foreground sm:text-2xl">
                  {level.range}
                </span>
                <span className="text-4xl font-extrabold text-primary sm:text-5xl">
                  {level.label}
                </span>
              </div>
              <div className="mt-6 h-4 overflow-hidden rounded-full bg-card">
                <div className={`h-full rounded-full ${level.tone}`} style={{ width: level.width }} />
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
