import {
  ArrowLeftRight,
  Beef,
  Check,
  Droplet,
  Gauge,
  ScanBarcode,
  Wheat,
} from "lucide-react";
import flahavans from "@/assets/packs/flahavans-organic-oats.webp.asset.json";
import { Reveal, Section } from "./section";

const steps = [
  {
    icon: ScanBarcode,
    title: "Scan any food product",
    copy: "Point your camera at a barcode, or search for a product by name.",
  },
  {
    icon: Gauge,
    title: "Get the score and the reasons",
    copy: "See nutrition, ingredients, additives and processing brought together in one clear result.",
  },
  {
    icon: ArrowLeftRight,
    title: "Find a better swap",
    copy: "Compare higher-scoring alternatives and see exactly what makes them different.",
  },
];

const nutrients = [
  { icon: Beef, label: "Protein", value: "5.0 g" },
  { icon: Wheat, label: "Fibre", value: "4.0 g" },
  { icon: Droplet, label: "Fat", value: "2.3 g" },
];

function ScannerCorners() {
  return (
    <>
      <span className="absolute left-5 top-5 size-8 rounded-tl-xl border-l-2 border-t-2 border-primary/60" />
      <span className="absolute right-5 top-5 size-8 rounded-tr-xl border-r-2 border-t-2 border-primary/60" />
      <span className="absolute bottom-5 left-5 size-8 rounded-bl-xl border-b-2 border-l-2 border-primary/60" />
      <span className="absolute bottom-5 right-5 size-8 rounded-br-xl border-b-2 border-r-2 border-primary/60" />
    </>
  );
}

export function ScannerGuide() {
  return (
    <Section className="overflow-hidden">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary/70">
          A real scan, explained
        </p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight text-primary sm:text-5xl">
          See what one scan tells you
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          From the barcode to the details behind the score, everything you need is in one place.
        </p>
      </Reveal>

      <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
        <Reveal>
          <div className="mx-auto w-full max-w-[31rem] rounded-[2rem] border border-border bg-card p-4 shadow-lift sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
                Scan result
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-bold text-primary">
                <Check className="size-3.5" aria-hidden="true" />
                Product found
              </span>
            </div>

            <div className="relative mt-5 flex h-64 items-center justify-center overflow-hidden rounded-3xl bg-surface sm:h-72">
              <ScannerCorners />
              <img
                src={flahavans.url}
                alt="Flahavan's Organic Porridge Oats"
                loading="lazy"
                width={320}
                height={400}
                className="h-52 w-auto object-contain drop-shadow-xl sm:h-60"
              />
              <span className="nura-scan-sweep absolute left-8 right-8 top-1/2 h-0.5 rounded-full bg-accent" />
            </div>

            <div className="mt-5 flex items-start justify-between gap-4">
              <div>
                <h3 className="max-w-56 text-xl font-extrabold leading-tight text-primary">
                  Flahavan's Organic Porridge Oats
                </h3>
                <p className="mt-2 text-sm font-medium text-muted-foreground">100% wholegrain</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="whitespace-nowrap font-extrabold text-risk-free">
                  <span className="text-4xl tracking-tight">97</span>
                  <span className="ml-1 text-sm text-primary">/100</span>
                </p>
                <p className="mt-1 text-sm font-extrabold text-primary">Excellent</p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl bg-surface p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Per 40 g serving
              </p>
              <div className="grid grid-cols-3 gap-2">
                {nutrients.map((nutrient) => (
                  <div key={nutrient.label} className="min-w-0">
                    <nutrient.icon className="size-4 text-risk-free" aria-hidden="true" />
                    <p className="mt-2 text-xs font-bold text-muted-foreground sm:text-sm">
                      {nutrient.label}
                    </p>
                    <p className="mt-0.5 whitespace-nowrap text-lg font-extrabold text-primary sm:text-xl">
                      {nutrient.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <ol className="relative space-y-5">
            <span className="absolute bottom-10 left-6 top-10 border-l border-dashed border-primary/25" aria-hidden="true" />
            {steps.map((step, index) => (
              <li key={step.title} className="relative grid grid-cols-[3rem_minmax(0,1fr)] gap-4">
                <span className="z-10 grid size-12 place-items-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground shadow-soft">
                  {index + 1}
                </span>
                <div className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-surface text-primary">
                      <step.icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <h3 className="text-xl font-extrabold leading-tight text-primary">{step.title}</h3>
                  </div>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </Section>
  );
}
