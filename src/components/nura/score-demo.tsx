import { useCountUp } from "@/hooks/use-reveal";
import { Reveal, Section } from "./section";
import { ScoreBadge } from "./phone-mockup";
import { Mascot } from "./mascot";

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
        <div className="mx-auto max-w-3xl rounded-[2rem] bg-card p-8 text-center shadow-lift sm:p-12">
          <div className="flex flex-col items-center gap-3">
            <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Protein Bar</h2>
            <ScoreBadge label="Excellent" />
          </div>

          <div className="mt-8 rounded-[1.75rem] bg-surface px-6 py-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
              Sláinte Score
            </p>
            <p className="mt-4 flex items-end justify-center gap-2 text-primary">
              <span
                ref={ref}
                className="text-8xl font-extrabold leading-none tabular-nums"
              >
                {value}
              </span>
              <span className="pb-2 text-2xl font-bold text-muted-foreground">/ 100</span>
            </p>
          </div>

          <dl className="mt-5 grid gap-3 sm:grid-cols-3">
            {attributes.map((item) => (
              <div key={item.label} className="rounded-3xl border border-border px-5 py-5">
                <dt className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {item.label}
                </dt>
                <dd className="mt-2 text-xl font-extrabold text-primary">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 rounded-3xl bg-surface p-6">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-muted-foreground">
              Why?
            </p>
            <p className="mx-auto mt-2 max-w-xl text-base font-semibold leading-snug text-primary">
              Strong nutritional profile and a short ingredient list.
            </p>
          </div>
        </div>
      </Reveal>
      <div className="relative z-10 -mb-16 mt-8 flex justify-center sm:-mb-20 sm:mt-10">
        <Mascot character="broccoli" bubble="Better picks below" connector size={76} />
      </div>

    </Section>
  );
}
