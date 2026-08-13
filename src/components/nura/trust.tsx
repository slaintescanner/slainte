import { Reveal, Section, SectionHeading } from "./section";

const points = [
  {
    title: "No paid scores",
    copy: "Brands cannot pay for a better Nura Score.",
  },
  {
    title: "No sponsored rankings",
    copy: "Recommendations are based on product information, not advertising.",
  },
  {
    title: "Clear methodology",
    copy: "Nura's scoring system is built to be transparent and understandable.",
  },
];

export function Trust() {
  return (
    <Section tone="card">
      <SectionHeading
        title="A score you can trust."
        copy="Nura is built to give you clear, independent information without sponsored scores."
      />
      <div className="mt-16 grid gap-5 sm:grid-cols-3">
        {points.map((point, index) => (
          <Reveal key={point.title} delay={index * 90} className="h-full">
            <div className="flex h-full flex-col items-center rounded-[2rem] bg-surface p-9 text-center">
              <span className="block h-3 w-12 rounded-full bg-accent" />
              <h3 className="mt-6 text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
                {point.title}
              </h3>
              <p className="mt-4 text-xl leading-snug text-muted-foreground sm:text-2xl">
                {point.copy}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
