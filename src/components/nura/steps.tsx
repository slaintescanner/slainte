import { Reveal, Section, SectionHeading } from "./section";

const steps = [
  { number: "01", title: "Scan", copy: "Point your phone at a product." },
  { number: "02", title: "Score", copy: "Nura gives it a score from 0 to 100." },
  { number: "03", title: "Understand", copy: "See what matters and why." },
];

export function Steps() {
  return (
    <Section tone="card">
      <SectionHeading
        title="One scan. One score."
        copy="Scan a product and get an instant Nura Score from 0 to 100."
      />
      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal key={step.number} delay={index * 90}>
            <div className="h-full rounded-3xl bg-surface p-7">
              <span className="text-sm font-extrabold tracking-[0.2em] text-accent-foreground/70">
                {step.number}
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-primary">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
