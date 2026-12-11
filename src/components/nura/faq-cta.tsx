import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Plus } from "lucide-react";
import { Reveal, Section } from "./section";

const faqs = [
  {
    q: "What is Sláinte and how does it work?",
    a: "Scan a barcode in a shop or at home and Sláinte reads the product's label: ingredients, additives and the nutrition panel. You get a score from 0 to 100, the reasons behind it, and higher scoring alternatives in the same category.",
  },
  {
    q: "How is the Sláinte Score calculated?",
    a: "Food starts from its nutrition panel using Nutri-Score, then adjusts for processing and for additives rated against EFSA evaluations. Every rule is published on the methodology page, with worked examples from real labels.",
  },
  {
    q: "Where does the product data come from?",
    a: "From the label printed on the pack, gathered from open food databases, Irish retailer listings and photos of the pack itself. If a product is missing or out of date, you can photograph the label and it is scored straight away.",
  },
  {
    q: "Is Sláinte free to use?",
    a: "Yes. Scanning and every score are free with an account. Sláinte+ adds extras such as deeper insights into your scans and better swaps.",
  },
  {
    q: "Do you score food, supplements and cosmetics?",
    a: "Yes, each with its own method. Food is judged on nutrition and processing, supplements on their formulation, and cosmetics on their ingredient list, including declared fragrance allergens.",
  },
  {
    q: "Can brands pay for a better score?",
    a: "No. Scores come only from the label. No brand can pay to change one.",
  },
];

export function FaqCta() {
  return (
    <Section id="faq" className="pt-0 sm:pt-0">
      <div className="rounded-[2.5rem] border border-border/60 bg-linear-to-b from-card to-surface px-5 py-12 sm:px-12 sm:py-16">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Questions</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-primary sm:text-5xl">Frequently asked questions</h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">Quick answers about scanning, scores and where the data comes from.</p>
        </Reveal>
        <Reveal className="mx-auto mt-10 max-w-3xl">
          <ul className="space-y-3">
            {faqs.map((f) => (
              <li key={f.q}>
                <details className="group rounded-2xl border border-border/60 bg-background shadow-xs transition-shadow open:shadow-md">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-foreground sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">{f.q}</span>
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/20 text-primary transition-transform group-open:rotate-45">
                      <Plus className="size-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-6 sm:text-base">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            More in the <Link to="/faq" className="font-semibold text-primary underline-offset-4 hover:underline">full FAQ</Link>.
          </p>
        </Reveal>
      </div>

      <Reveal className="mt-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-linear-to-br from-primary to-primary/85 px-6 py-12 text-primary-foreground sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -bottom-20 size-72 rounded-full bg-accent/20 blur-3xl" aria-hidden="true" />
          <div className="relative grid items-center gap-10 md:grid-cols-[auto_minmax(0,1fr)]">
            <div className="mx-auto w-52 rotate-[-6deg] rounded-[2.2rem] border-4 border-foreground/80 bg-background p-4 text-foreground shadow-2xl md:mx-0" aria-hidden="true">
              <div className="mx-auto mb-4 h-4 w-16 rounded-full bg-foreground/80" />
              <p className="text-center text-sm font-extrabold text-primary">Sláinte</p>
              <p className="mt-1 text-center text-[11px] text-muted-foreground">Flahavan’s Organic Oats</p>
              <div className="mx-auto mt-3 grid size-24 place-items-center rounded-full border-8 border-primary">
                <div className="text-center">
                  <p className="text-3xl font-extrabold leading-none text-primary">92</p>
                  <p className="text-[10px] font-bold text-primary">Excellent</p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5 rounded-xl bg-surface p-3 text-[11px] font-semibold">
                {["Whole grain oats", "Low in sugar", "No additives"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5"><Check className="size-3 text-primary" />{t}</li>
                ))}
              </ul>
            </div>
            <div className="text-center md:text-left">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                Start scanning with <span className="rounded-xl bg-accent px-2 text-primary">Sláinte.</span>
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg md:mx-0 mx-auto">
                Check the ingredients, see the score and find better swaps for the food, supplements and cosmetics you buy.
              </p>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start sm:justify-center">
                <Link to="/auth" className="inline-flex items-center gap-2 rounded-full bg-background px-7 py-3.5 text-base font-bold text-primary transition-transform hover:scale-[1.02]">
                  Create a free account <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link to="/methodology" search={{ category: "food" }} className="text-sm font-semibold text-primary-foreground/90 underline-offset-4 hover:underline">
                  How scores work
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
