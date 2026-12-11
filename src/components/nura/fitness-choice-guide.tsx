import { Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronRight,
  Droplet,
  Dumbbell,
  FlaskConical,
  Leaf,
  Wheat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { bandFor } from "@/services/score/thresholds";
import { NUVION_VANILLA_LABEL } from "@/services/products/nuvion-vanilla-label";
import nuvion from "@/assets/makers/nuvion-vanilla-pouch.webp.asset.json";
import glenisk from "@/assets/makers/glenisk-pack.webp.asset.json";
import fulfil from "@/assets/packs/fulfil.webp.asset.json";
import allReal from "@/assets/makers/all-real-pack.webp.asset.json";

const steps = [
  {
    title: "Scan any nutrition product",
    copy: "Scan protein powders, shakes, snacks and everyday foods to see what's inside.",
  },
  {
    title: "See the full picture",
    copy: "Check key nutrients, ingredients and additives in one clear view.",
  },
  {
    title: "Make a better choice",
    copy: "Understand the label, compare scores and find a better swap if you want one.",
  },
];

const scanPacks = [
  { image: nuvion, alt: "Nuvion Vanilla Whey Protein" },
  { image: allReal, alt: "All Real Choc Sea Salt Protein Bar" },
  { image: glenisk, alt: "Glenisk Organic Natural Kefir" },
];

const servingScale = 30 / 100;
const panel = NUVION_VANILLA_LABEL.nutriments;
const perServing = (value: number | undefined, decimals: number) =>
  ((value ?? 0) * servingScale).toFixed(decimals);

const nutrients = [
  { name: "Protein", value: `${perServing(panel.protein100g, 0)} g`, icon: Dumbbell },
  { name: "Carbs", value: `${perServing(panel.carbohydrates100g, 1)} g`, icon: Wheat },
  { name: "Fat", value: `${perServing(panel.fat100g, 1)} g`, icon: Droplet },
];

const comparisons = [
  {
    image: fulfil,
    brand: "Fulfil",
    name: "Chocolate Brownie",
    score: 24,
    barcode: "5391532122168",
  },
  {
    image: allReal,
    brand: "All Real",
    name: "Choc Sea Salt",
    score: 74,
    barcode: "5391528850020",
  },
];

export function FitnessChoiceGuide() {
  return (
    <section aria-labelledby="fitness-guide-title" className="bg-background px-5 pb-16 pt-2 sm:px-8 sm:pb-24" data-testid="fitness-choice-guide">
      <div className="mx-auto max-w-6xl">
        <h2 id="fitness-guide-title" className="mx-auto max-w-4xl text-center text-[2rem] font-extrabold leading-[1.15] tracking-tight text-primary sm:text-5xl">
          How Sláinte helps your{" "}
          <span className="box-decoration-clone rounded-xl bg-surface px-2 py-0.5">fitness &amp; nutrition</span>{" "}
          routine
        </h2>

        <ol className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-3 lg:gap-10">
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex min-w-0 flex-col">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-surface text-lg font-extrabold text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-primary">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{step.copy}</p>

              {index === 0 ? (
                <div className="mt-8 flex min-h-56 flex-1 items-end justify-center gap-1 rounded-[2rem] bg-surface/70 px-3 pb-7 pt-8 sm:gap-3">
                  {scanPacks.map(({ image, alt }, packIndex) => (
                    <img
                      key={alt}
                      src={image.url}
                      alt={alt}
                      width={240}
                      height={300}
                      loading="lazy"
                      className={cn(
                        "h-36 w-1/3 object-contain drop-shadow-lg sm:h-44",
                        packIndex === 1 && "h-40 sm:h-48",
                      )}
                    />
                  ))}
                </div>
              ) : null}

              {index === 1 ? (
                <div className="mt-8 flex-1 rounded-[2rem] border border-border/60 bg-card p-4 shadow-soft sm:p-5">
                  <dl className="grid grid-cols-3 gap-2">
                    {nutrients.map(({ name, value, icon: Icon }) => (
                      <div key={name} className="rounded-2xl bg-surface px-2 py-4 text-center">
                        <Icon aria-hidden="true" className="mx-auto size-6 text-primary" strokeWidth={1.8} />
                        <dt className="mt-2 text-xs font-semibold text-primary sm:text-sm">{name}</dt>
                        <dd className="mt-0.5 text-lg font-extrabold text-primary sm:text-xl">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-3 divide-y divide-border">
                    <div className="flex items-center gap-3 py-4">
                      <Leaf aria-hidden="true" className="size-5 text-risk-free" />
                      <span className="text-sm font-bold text-foreground">Key ingredients (3)</span>
                      <ChevronRight aria-hidden="true" className="ml-auto size-5 text-muted-foreground" />
                    </div>
                    <div className="flex items-center gap-3 py-4">
                      <FlaskConical aria-hidden="true" className="size-5 text-risk-low" />
                      <span className="text-sm font-bold text-foreground">Additives (2)</span>
                      <span aria-label="Worth knowing" className="ml-auto size-3 rounded-full bg-risk-low" />
                      <ChevronRight aria-hidden="true" className="size-5 text-muted-foreground" />
                    </div>
                  </div>
                  <p className="text-center text-xs leading-relaxed text-muted-foreground">Nuvion Vanilla Whey Protein, per 30 g serving.</p>
                </div>
              ) : null}

              {index === 2 ? (
                <div className="relative mt-8 flex-1 rounded-[2rem] bg-surface/70 p-4">
                  <div className="grid h-full grid-cols-2 items-center gap-3">
                    {comparisons.map(({ image, brand, name, score, barcode }) => {
                      const band = bandFor(score);
                      return (
                        <Link
                          key={barcode}
                          to="/product/$barcode"
                          params={{ barcode }}
                          aria-label={`${brand} ${name}, ${score} out of 100, ${band.band}. Open its full breakdown.`}
                          className="group flex h-full min-w-0 flex-col items-center rounded-2xl bg-card px-2 py-5 text-center shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                        >
                          <span className={cn("rounded-full px-3 py-1.5 text-xl font-extrabold", band.soft, band.text)}>
                            {score}<span className="text-xs font-semibold">/100</span>
                          </span>
                          <img src={image.url} alt={`${brand} ${name} pack`} width={280} height={180} loading="lazy" className="mt-5 h-24 w-full object-contain transition-transform duration-300 group-hover:-translate-y-1 sm:h-28" />
                          <span className="mt-4 text-sm font-extrabold text-primary">{brand}</span>
                          <span className="mt-1 text-xs leading-relaxed text-muted-foreground">{name}</span>
                          <span className={cn("mt-auto pt-3 text-xs font-bold", band.text)}>{band.band}</span>
                        </Link>
                      );
                    })}
                  </div>
                  <span aria-hidden="true" className="absolute left-1/2 top-1/2 z-10 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft">
                    <ArrowLeftRight className="size-5" />
                  </span>
                </div>
              ) : null}

              {index < steps.length - 1 ? <ArrowRight aria-hidden="true" className="absolute -right-7 bottom-28 hidden size-6 text-accent lg:block" /> : null}
            </li>
          ))}
        </ol>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-muted-foreground">Scores use each product's saved label. Tap either bar to open its full breakdown.</p>
        <div className="mt-8 text-center sm:mt-10">
          <Button asChild size="lg" className="h-14 rounded-full px-8 text-base font-bold shadow-soft">
            <Link to="/scan">Explore Fitness &amp; Nutrition <ArrowRight aria-hidden="true" className="ml-1 size-5" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
