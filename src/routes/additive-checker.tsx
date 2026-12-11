import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/nura/header";
import { Footer } from "@/components/nura/footer";
import { Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { AdditiveAttention } from "@/components/nura/additive-attention";
import { AdditiveHowItWorks } from "@/components/nura/additive-how-it-works";
import { AdditiveIngredientList } from "@/components/nura/additive-ingredient-list";
import { AdditiveScorePicture } from "@/components/nura/additive-score-picture";
import { AdditiveFaq } from "@/components/nura/additive-faq";
import { AdditiveFinalCta } from "@/components/nura/additive-final-cta";
import { pageHead } from "@/lib/seo";
import taytoScan from "@/assets/additive-checker/tayto-additive-phone.webp.asset.json";

const title = "Additive checker for Irish food | Sláinte";
const description =
  "Scan any Irish or EU food and see every additive on the label, from E numbers to flavour enhancers, explained in plain words.";

export const Route = createFileRoute("/additive-checker")({
  head: () => pageHead({ title, description, path: "/additive-checker" }),
  component: AdditiveCheckerPage,
});

function AdditiveCheckerPage() {
  return (
    <>
      <Header />
      <main>
        <section className="relative overflow-hidden bg-background px-5 pb-12 pt-12 sm:px-8 sm:pt-16">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <Reveal className="text-center lg:text-left">
              <h1 className="text-[2.4rem] font-extrabold leading-[1.1] text-primary sm:text-5xl lg:text-[3.3rem]">
                An{" "}
                <span className="whitespace-nowrap rounded-2xl bg-surface px-3">additive checker</span>{" "}
                that shows what's worth a second look
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground lg:mx-0">
                Scan a barcode and Sláinte lists every additive on the label, with its E number,
                what it does and whether it needs your attention.
              </p>
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Button asChild size="lg" className="h-14 rounded-full px-8 text-base font-bold shadow-soft">
                  <Link to="/scan">
                    Check additives <ArrowRight className="ml-1 h-5 w-5" />
                  </Link>
                </Button>
                <span className="text-sm font-semibold text-muted-foreground">
                  Built for Irish &amp; EU products
                </span>
              </div>
            </Reveal>
            <Reveal delay={120} className="relative">
              <div className="pointer-events-none absolute inset-x-6 inset-y-10 rounded-full bg-surface" />
              <img
                src={taytoScan.url}
                alt="Sláinte scanning a bag of Tayto Cheese & Onion, listing 6 additives including E621, E330 and E160c"
                width={900}
                height={1140}
                fetchPriority="high"
                className="relative mx-auto w-full max-w-[460px] object-contain drop-shadow-xl"
              />
            </Reveal>
          </div>
        </section>
        <AdditiveAttention />
        <AdditiveHowItWorks />
        <AdditiveIngredientList />
        <AdditiveScorePicture />
        <AdditiveFaq />
        <AdditiveFinalCta />
      </main>
      <Footer />
    </>
  );
}
