import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Barcode,
  Check,
  Droplet,
  Dumbbell,
  FlaskConical,
  Info,
  Leaf,
  ScanLine,
  Wheat,
} from "lucide-react";
import { NUVION_VANILLA_LABEL } from "@/services/products/nuvion-vanilla-label";

const ingredients = [
  {
    name: "Whey protein concentrate",
    description: "A concentrated dairy protein and the powder's main ingredient.",
    tag: "Protein source",
    dot: "bg-risk-free",
    icon: Check,
  },
  {
    name: "Sucralose",
    description: "A sweetener that adds sweetness without sugar.",
    tag: "Sweetener",
    dot: "bg-risk-low",
    icon: Info,
  },
  {
    name: "Sunflower & soya lecithin",
    description: "Emulsifiers that help the powder mix smoothly.",
    tag: "Emulsifier",
    dot: "bg-risk-low",
    icon: Info,
  },
];

const servingScale = 30 / 100;
const panel = NUVION_VANILLA_LABEL.nutriments;
const perServing = (value: number | undefined, decimals: number) =>
  ((value ?? 0) * servingScale).toFixed(decimals);

const nutrients = [
  {
    name: "Protein",
    value: `${perServing(panel.protein100g, 0)} g`,
    icon: Dumbbell,
  },
  {
    name: "Carbs",
    value: `${perServing(panel.carbohydrates100g, 1)} g`,
    icon: Wheat,
  },
  {
    name: "Fat",
    value: `${perServing(panel.fat100g, 1)} g`,
    icon: Droplet,
  },
];

const features = [
  {
    icon: Barcode,
    title: "Product insights in one scan",
    text: "See key ingredients, added sweeteners and thickeners, with clear guidance on what each one does.",
  },
  {
    icon: Leaf,
    title: "Nutrition, decoded",
    text: "Check the nutrients in a serving, understand the label and compare products when you want another option.",
  },
];

export function FitnessInsights() {
  return (
    <section
      aria-labelledby="fitness-insights-title"
      className="bg-background px-5 pb-16 pt-4 sm:px-8 sm:pb-24"
      data-testid="fitness-insights"
    >
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-primary px-5 py-9 sm:rounded-[3rem] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 size-[30rem] rounded-full bg-accent/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-56 right-0 size-[32rem] rounded-full bg-primary-foreground/5" />

        <div className="relative">
          <h2 id="fitness-insights-title" className="mx-auto max-w-4xl text-center text-[2rem] font-extrabold leading-[1.15] tracking-tight text-primary-foreground sm:text-5xl">
            What Sláinte does for your{" "}
            <span className="box-decoration-clone rounded-xl bg-primary-foreground px-2 py-0.5 text-primary">fitness &amp; nutrition</span>{" "}
            routine
          </h2>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
            <div>
              <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                <p className="max-w-md text-lg font-semibold leading-relaxed text-primary-foreground/90">
                  Scan a protein powder, shake or everyday food and we’ll read the label for you.
                </p>
                <Link
                  to="/scan"
                  className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-primary-foreground px-5 py-4 font-extrabold text-primary shadow-soft transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <ScanLine aria-hidden="true" className="size-6" />
                  Scan product
                  <ArrowRight aria-hidden="true" className="size-5" />
                </Link>
              </div>

              <div className="mt-10 space-y-7">
                {features.map(({ icon: Icon, title, text }) => (
                  <div key={title} className="flex items-start gap-4">
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-foreground text-primary">
                      <Icon aria-hidden="true" className="size-7" strokeWidth={1.8} />
                    </span>
                    <div>
                      <h3 className="text-xl font-extrabold text-primary-foreground sm:text-2xl">{title}</h3>
                      <p className="mt-1.5 leading-relaxed text-primary-foreground/80">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="rounded-3xl bg-card p-5 shadow-lift sm:p-7">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                  <FlaskConical aria-hidden="true" className="size-6 text-primary" />
                  <h3 className="text-xl font-extrabold text-primary">Key ingredients</h3>
                </div>
                <ul className="divide-y divide-border">
                  {ingredients.map(({ name, description, tag, dot, icon: Icon }) => (
                    <li key={name} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                      <div>
                        <p className="font-extrabold text-foreground">{name}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
                      </div>
                      <span className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-full bg-surface px-3 py-2 text-xs font-bold text-primary">
                        <Icon aria-hidden="true" className="size-3.5" />
                        {tag}
                        <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
                {nutrients.map(({ name, value, icon: Icon }) => (
                  <div key={name} className="rounded-2xl bg-card px-2 py-5 text-center shadow-soft sm:flex sm:items-center sm:justify-center sm:gap-3 sm:px-4 sm:text-left">
                    <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-surface text-primary sm:mx-0 sm:size-12">
                      <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
                    </span>
                    <div className="mt-3 sm:mt-0">
                      <dt className="text-sm font-bold text-primary sm:text-base">{name}</dt>
                      <dd className="mt-0.5 text-xl font-extrabold tracking-tight text-primary sm:text-3xl">{value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-center text-xs leading-relaxed text-primary-foreground/75">
                Nuvion Vanilla Whey Protein, per 30 g serving. Contains milk and soya.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
