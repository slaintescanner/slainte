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
      <div className="mx-auto mt-14 grid max-w-3xl gap-5 sm:grid-cols-2">
        {products.map((product, index) => (
          <Reveal key={product.name} delay={index * 100}>
            <div
              className={
                product.recommended
                  ? "relative h-full rounded-[2rem] border-2 border-accent bg-card p-8 text-center shadow-lift"
                  : "relative h-full rounded-[2rem] border border-border bg-card p-8 text-center"
              }
            >
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {product.name}
              </p>
              <p className="mt-5 text-6xl font-extrabold text-primary tabular-nums">
                {product.score}
              </p>
              <p className="mt-1 text-sm font-bold text-muted-foreground">/ 100</p>
              <p className="mt-4 text-sm font-extrabold uppercase tracking-[0.14em] text-accent-foreground">
                {product.verdict}
              </p>
              {product.recommended ? (
                <p className="mt-6 flex items-center justify-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-extrabold text-primary">
                  <AppleMark className="h-5 w-5" />
                  Nura recommends this one
                </p>
              ) : null}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
