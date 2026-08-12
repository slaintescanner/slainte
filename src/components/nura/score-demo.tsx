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
        <div className="mx-auto max-w-4xl rounded-[2.5rem] bg-card p-8 text-center shadow-lift sm:p-14">
          <div className="flex flex-col items-center gap-4">
            <h2 className="text-4xl font-extrabold text-primary sm:text-6xl">Protein Bar</h2>
            <ScoreBadge label="Excellent" />
          </div>

          <div className="mt-10 rounded-[2rem] bg-surface px-6 py-12">
            <p className="text-base font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70 sm:text-lg">
              Nura Score
            </p>
            <p className="mt-5 flex items-end justify-center gap-3 text-primary">
              <span
                ref={ref}
                className="text-[8rem] font-extrabold leading-none tabular-nums sm:text-[12rem]"
              >
                {value}
              </span>
              <span className="pb-4 text-3xl font-bold text-muted-foreground sm:text-5xl">
                / 100
              </span>
            </p>
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {attributes.map((item) => (
              <div key={item.label} className="rounded-[1.75rem] border border-border px-6 py-7">
                <dt className="text-base font-bold uppercase tracking-[0.2em] text-muted-foreground sm:text-lg">
                  {item.label}
                </dt>
                <dd className="mt-2 text-3xl font-extrabold text-primary sm:text-4xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 rounded-[1.75rem] bg-surface p-8">
            <p className="text-base font-bold uppercase tracking-[0.24em] text-muted-foreground sm:text-lg">
              Why?
            </p>
            <p className="mx-auto mt-3 max-w-2xl text-2xl font-semibold leading-snug text-primary sm:text-3xl">
              Strong nutritional profile and a short ingredient list.
            </p>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
