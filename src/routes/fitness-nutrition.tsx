import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeftRight, Dumbbell, Leaf } from "lucide-react";
import { Header } from "@/components/nura/header";
import { Footer } from "@/components/nura/footer";
import { FitnessInsights } from "@/components/nura/fitness-insights";
import { FitnessChoiceGuide } from "@/components/nura/fitness-choice-guide";
import { FitnessWheyComparison } from "@/components/nura/fitness-whey-comparison";
import { FitnessPowderIngredients } from "@/components/nura/fitness-powder-ingredients";
import { FitnessFaqTools } from "@/components/nura/fitness-faq-tools";
import { FitnessBrandLogos } from "@/components/nura/fitness-brand-logos";
import { FitnessFinalCta } from "@/components/nura/fitness-final-cta";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/seo";
import showcase from "@/assets/fitness-nutrition/nutrition-showcase.webp.asset.json";

export const Route = createFileRoute("/fitness-nutrition")({
  head: () => pageHead({
    title: "Fitness & nutrition scanner | Sláinte",
    description: "Check protein, key nutrients and ingredients in everyday foods, shakes and protein powders with the Sláinte scanner.",
    path: "/fitness-nutrition",
  }),
  component: FitnessNutritionPage,
});

function FitnessNutritionPage() {
  return (
    <>
      <Header />
      <main>
        <section aria-labelledby="fitness-title" className="overflow-hidden bg-background px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
            <div className="text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-bold text-primary">
                <Dumbbell aria-hidden="true" className="h-5 w-5" /> Fitness &amp; Nutrition Scanner
              </p>
              <h1 id="fitness-title" className="mt-6 text-[2.4rem] font-extrabold leading-[1.12] tracking-tight text-primary sm:text-5xl lg:text-[3.4rem]">
                Make smarter nutrition choices for{" "}
                <span className="rounded-xl bg-surface px-2">your goals</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground lg:mx-0">
                Scan protein powders, shakes and everyday foods to check their nutrients, understand their ingredients and compare your options.
              </p>
              <ul className="mx-auto mt-8 grid max-w-xl grid-cols-3 gap-3 text-left lg:mx-0">
                {[
                  { icon: Dumbbell, text: "Check key nutrients" },
                  { icon: Leaf, text: "Spot additives" },
                  { icon: ArrowLeftRight, text: "Compare options" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex min-w-0 flex-col items-center gap-3 text-center text-sm font-bold text-primary sm:flex-row sm:text-left">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface"><Icon aria-hidden="true" className="h-6 w-6" /></span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-col items-center gap-4 lg:items-start">
                <Button asChild size="lg" className="h-14 rounded-full px-7 text-base font-bold shadow-soft">
                  <Link to="/scan">Explore Fitness &amp; Nutrition <ArrowRight aria-hidden="true" /></Link>
                </Button>
                <Link to="/learn/how-much-protein-do-i-need" className="text-sm font-semibold text-primary underline underline-offset-4">Try the protein calculator</Link>
              </div>
            </div>
            <figure className="mx-auto w-full max-w-[640px]">
              <img src={showcase.url} width={1200} height={900} fetchPriority="high" alt="Illustrative Sláinte nutrition screen showing Nuvion whey protein alongside Bloom, Optimum Nutrition and Myprotein packs" className="w-full rounded-[2rem] object-contain" />
              <figcaption className="mx-auto mt-4 max-w-md text-center text-xs leading-relaxed text-muted-foreground">{"\n"}</figcaption>
            </figure>
          </div>
        </section>
        <FitnessBrandLogos />
        <FitnessInsights />
        <FitnessChoiceGuide />
        <FitnessWheyComparison />
        <FitnessPowderIngredients />
        <FitnessFaqTools />
        <FitnessFinalCta />
      </main>
      <Footer />
    </>
  );
}