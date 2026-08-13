import { Reveal, Section, SectionHeading } from "./section";
import { AppleMark } from "./logo";

const products = [
  { name: "Product A", score: 63, verdict: "Okay", recommended: false },
  { name: "Product B", score: 91, verdict: "Excellent", recommended: true },
];

export function Comparison() {
  return (
    <Section>
      <SectionHeading
        title="Better choices, made simple."
        copy="Compare products and quickly see which one scores better."
      />
      <div className="mx-auto mt-16 grid max-w-4xl gap-5 sm:grid-cols-2">
        {products.map((product, index) => (
          <Reveal key={product.name} delay={index * 100} className="h-full">
            <div
              className={
                product.recommended
                  ? "flex h-full flex-col items-center rounded-[2.5rem] border-2 border-accent bg-card p-9 text-center shadow-lift"
                  : "flex h-full flex-col items-center rounded-[2.5rem] border border-border bg-card p-9 text-center"
              }
            >
              <p className="text-xl font-bold uppercase tracking-[0.2em] text-muted-foreground sm:text-2xl">
                {product.name}
              </p>
              <p className="mt-6 text-[7rem] font-extrabold leading-none text-primary tabular-nums sm:text-[9rem]">
                {product.score}
              </p>
              <p className="mt-3 text-xl font-bold text-muted-foreground sm:text-2xl">/ 100</p>
              <p className="mt-5 text-2xl font-extrabold uppercase tracking-[0.16em] text-accent-foreground sm:text-3xl">
                {product.verdict}
              </p>
              <p className="mt-auto flex items-center justify-center gap-3 rounded-full bg-surface px-6 py-4 text-lg font-extrabold text-primary sm:text-xl">
                <AppleMark className="h-7 w-7 shrink-0" />
                {product.recommended ? "Nura recommends this one" : "Lower scoring option"}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
