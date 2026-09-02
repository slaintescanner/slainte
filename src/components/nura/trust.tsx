import { Reveal, Section, SectionHeading } from "./section";

const points = [
  {
    title: "No paid scores",
    copy: "Brands cannot pay for a better Sláinte Score.",
  },
  {
    title: "No sponsored rankings",
    copy: "Recommendations are based on product information, not advertising.",
  },
  {
    title: "Clear methodology",
    copy: "Sláinte's scoring system is built to be transparent and understandable.",
  },
];

export function Trust() {
  return (
    <Section tone="card">
      <SectionHeading
        title="A score you can trust."
        copy="Sláinte is built to give you clear, independent information without sponsored scores."
      />
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {points.map((point, index) => (
          <Reveal key={point.title} delay={index * 90} className="h-full">
            <div className="flex h-full flex-col items-center rounded-3xl bg-surface p-7 text-center">
              <span className="block h-2 w-8 rounded-full bg-accent" />
              <h3 className="mt-5 text-xl font-extrabold leading-tight text-primary">
                {point.title}
              </h3>
              <p className="mt-3 text-sm leading-snug text-muted-foreground">{point.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
