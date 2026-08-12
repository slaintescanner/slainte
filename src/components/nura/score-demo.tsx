import { useCountUp } from "@/hooks/use-reveal";
import { Reveal, Section } from "./section";
import { ScoreBadge } from "./phone-mockup";

const attributes = [
  { label: "Protein", value: "High" },
  { label: "Sugar", value: "Low" },
  { label: "Ingredients", value: "Simple" },
];

export function ScoreDemo() {
  const { ref, value } = useCountUp(92, 1300);

  return (
    <Section>
      <Reveal>
        <div className="mx-auto max-w-3xl rounded-[2.5rem] bg-card p-8 shadow-lift sm:p-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Protein Bar</h2>
            <ScoreBadge label="Excellent" />
          </div>

          <div className="mt-8 rounded-3xl bg-surface px-6 py-10 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-accent-foreground/70">
              Nura Score
            </p>
            <p className="mt-4 flex items-end justify-center gap-2 text-primary">
              <span ref={ref} className="text-8xl font-extrabold leading-none tabular-nums">
                {value}
              </span>
              <span className="pb-3 text-2xl font-bold text-muted-foreground">/ 100</span>
            </p>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {attributes.map((item) => (
              <div key={item.label} className="rounded-2xl border border-border px-5 py-4">
                <dt className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="mt-1 text-xl font-extrabold text-primary">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 rounded-2xl bg-surface p-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Why?
            </p>
            <p className="mt-2 text-base font-semibold text-primary">
              Strong nutritional profile and a short ingredient list.
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
