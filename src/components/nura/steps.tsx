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
      <div className="mt-16 grid gap-5 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Reveal key={step.number} delay={index * 90} className="h-full">
            <div className="flex h-full flex-col items-center rounded-[2rem] bg-surface p-9 text-center">
              <span className="text-xl font-extrabold tracking-[0.3em] text-accent-foreground/70 sm:text-2xl">
                {step.number}
              </span>
              <h3 className="mt-5 text-4xl font-extrabold text-primary sm:text-5xl">
                {step.title}
              </h3>
              <p className="mt-4 text-xl leading-snug text-muted-foreground sm:text-2xl">
                {step.copy}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
