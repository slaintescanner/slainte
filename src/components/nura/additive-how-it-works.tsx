import { Link } from "@tanstack/react-router";
import { ArrowRight, ScanLine, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { bandFor } from "@/services/score/thresholds";
import type { Product } from "@/services/products/types";
import tayto from "@/assets/tayto-cheese-onion.webp.asset.json";
import joes from "@/assets/additive-checker/joes-root-crisps.webp.asset.json";
import { Reveal } from "./section";

const steps = [
  { title: "Scan or search", copy: "Scan a barcode in the shop or at home, or search for a product by name." },
  { title: "Understand the additives", copy: "See what each additive does and whether it deserves a closer look." },
  { title: "Compare and choose", copy: "Compare similar products and their Sláinte Scores before you decide." },
];

// Catalogue label snapshots. Scores are calculated by the same engine as product pages.
const examples: { image: string; label: Product }[] = [
  {
    image: tayto.url,
    label: {
      id: "additive-example-tayto", organic: false,
      barcode: "5011096011059", name: "Cheese & Onion", brand: "Tayto", category: "Crisps",
      source: "open_food_facts", additives: ["E100", "E160C", "E392"],
      ingredientsText: "Potato, Vegetable Oil (Sunflower, Rapeseed in varying proportions), Cheese & Onion Flavour [Onion Powder, Yeast Powder, Natural Flavourings, Salt, Dextrose, Starch, Cheese Powder (Contains Whey Powder) (MILK), Sugar, Yeast Extract, Colours (Paprika Extract, Curcumin), Antioxidant (Rosemary Extract)]. May contain traces of Wheat, Soya and Barley. ADDITIONAL INFORMATION Suitable for Vegetarians No Added MSG No Artificial Colours or Flavours • Source of Fibre",
      nutriments: { energyKcal100g: 523, fat100g: 31, saturatedFat100g: 2.7, carbohydrates100g: 52.5, sugars100g: 2.1, protein100g: 6.3, salt100g: 1.4, fruitVegetablePulse100g: 10.4166666666667 },
    },
  },
  {
    image: joes.url,
    label: {
      id: "additive-example-joes", organic: false,
      barcode: "0299001000027", name: "Carrot, Parsnip & Beetroot", brand: "Joe's Farm Crisps", category: "vegetable crisps",
      source: "brand_published", additives: [],
      ingredientsText: "Carrot, parsnip, beetroot, sunflower oil, Achill Island sea salt",
      nutriments: { energyKcal100g: 581.1, fat100g: 43.92, saturatedFat100g: 3.84, carbohydrates100g: 39.35, sugars100g: 18.15, fibre100g: 6.5, protein100g: 3.85, salt100g: 0.7 },
    },
  },
];

export function AdditiveHowItWorks() {
  return (
    <section className="bg-background px-5 py-16 sm:px-8 sm:py-24" aria-labelledby="additive-steps-title">
      <div className="mx-auto max-w-6xl">
        <Reveal className="text-center">
          <h2 id="additive-steps-title" className="text-4xl font-extrabold leading-tight tracking-tight text-primary sm:text-5xl">
            How to check food additives<br className="hidden sm:block" /> with Sláinte
          </h2>
        </Reveal>
        <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <Reveal>
            <ol className="divide-y divide-border">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-5 py-7 first:pt-0 last:pb-0 sm:gap-6">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-primary-foreground sm:size-14">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">{step.title}</h3>
                    <p className="mt-3 max-w-sm text-base leading-relaxed text-muted-foreground sm:text-lg">{step.copy}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-[2rem] border border-border/70 bg-surface p-5 sm:p-8" data-testid="additive-comparison">
              <div className="flex items-center justify-center gap-3 text-primary sm:gap-5" aria-hidden="true">
                <span className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-sm font-bold"><ScanLine className="size-5" /> Scan</span>
                <span className="text-sm text-muted-foreground">or</span>
                <span className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-3 text-sm font-bold"><Search className="size-5" /> Search</span>
              </div>
              <div className="relative mt-6 grid grid-cols-2 gap-3 sm:gap-5">
                {examples.map(({ image, label }) => {
                  const result = meetsFoodMinimumData(label) ? calculateFoodScore(label) : null;
                  const band = result ? bandFor(result.score) : null;
                  return (
                    <Link key={label.barcode} to="/product/$barcode" params={{ barcode: label.barcode }} aria-label={`See the full score for ${label.brand} ${label.name}`} className="group flex min-w-0 flex-col items-center rounded-2xl bg-card px-3 py-5 shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:px-4">
                      {result && band ? <span className="flex items-baseline gap-1 rounded-full border border-border/60 px-3 py-1.5"><strong className={cn("text-2xl font-extrabold sm:text-3xl", band.text)}>{result.score}</strong><span className="text-xs font-semibold text-muted-foreground">/100</span></span> : null}
                      <img src={image} alt={`${label.brand} ${label.name} pack`} width={240} height={300} loading="lazy" className="mt-4 h-40 w-full object-contain transition-transform duration-300 group-hover:-translate-y-1 sm:h-56" />
                      <h3 className="mt-4 text-center text-sm font-extrabold text-primary sm:text-base">{label.brand}</h3>
                      <p className="mt-1 text-center text-xs leading-relaxed text-muted-foreground sm:text-sm">{label.name}</p>
                      {band ? <span className={cn("mt-auto pt-3 text-xs font-bold", band.text)}>{band.band}</span> : null}
                    </Link>
                  );
                })}
              </div>
              <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">The full score considers nutrition and ingredients, including additives.<br />Tap either pack to see its breakdown.</p>
            </div>
          </Reveal>
        </div>
        <Reveal className="mt-10 text-center sm:mt-14">
          <Button asChild size="lg" className="h-14 rounded-full px-8 text-base font-bold shadow-soft">
            <Link to="/scan">Start scanning for free <ArrowRight className="ml-1 size-5" /></Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}