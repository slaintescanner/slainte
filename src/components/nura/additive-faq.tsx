import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Dumbbell, Plus, ScanLine } from "lucide-react";

const faqs = [
  {
    q: "How does the Sláinte Additive Checker rate additives?",
    a: "Sláinte identifies additives by their name or E number and shows their purpose, an attention rating and a plain-language explanation. Ratings reflect the additive's classification and relevant safety or EU regulatory flags. The full food score also considers nutrition and processing.",
  },
  {
    q: "Are all food additives bad for you?",
    a: "No. Additives have different purposes, from keeping food fresh to helping ingredients mix. An E number identifies an additive; it does not, on its own, mean that a food is unhealthy. Sláinte explains each one so you can understand the specific reasons behind its rating.",
  },
  {
    q: "What do the colour ratings mean?",
    a: "Green means no attention flags, amber means worth knowing, and red means higher attention. These colours describe the additive, not the overall food score. An attention rating is not a prediction of harm from eating a particular product or a substitute for personal medical advice.",
  },
  {
    q: "Can I see all the additives in a product?",
    a: "Open a product's ingredient breakdown to see the additives recognised from its saved label, with their E numbers and explanations. The result depends on the completeness and accuracy of that label. If details are missing or the recipe has changed, use the pack-photo option to provide the current label. Always check the packaging if you have an allergy.",
  },
  {
    q: "Is the Additive Checker free to use?",
    a: "Yes. Scanning, product scores and the ingredient breakdown are free with a Sláinte account. Sláinte+ adds extras such as deeper insights into your scans and better swaps.",
  },
];

const resources = [
  { title: "Protein calculator", copy: "Estimate your daily protein target and see what it looks like in food.", to: "/learn/how-much-protein-do-i-need" as const, icon: Dumbbell },
  { title: "Food scanner", copy: "Check a product’s score, ingredients and declared nutrition.", to: "/scan" as const, icon: ScanLine },
  { title: "Nutrition guide", copy: "Understand the calories, macros and key nutrients on a food label.", to: "/learn/nutrition" as const, icon: BookOpen },
];

export function AdditiveFaq() {
  return (
    <section className="bg-background px-5 pb-16 sm:px-8 sm:pb-24" aria-labelledby="additive-faq-title">
      <div className="mx-auto max-w-6xl" data-testid="additive-faq">
        <div className="mx-auto max-w-4xl rounded-[2rem] border border-border/60 bg-linear-to-br from-surface to-card px-5 py-10 sm:rounded-[2.5rem] sm:px-12 sm:py-12">
          <h2 id="additive-faq-title" className="text-center text-3xl font-extrabold tracking-tight text-primary sm:text-5xl">Additive Checker FAQ</h2>
          <div className="mt-8 divide-y divide-border sm:mt-10">
            {faqs.map((faq) => (
              <details key={faq.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 rounded-lg py-5 text-left font-extrabold text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-lg [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">{faq.q}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-open:rotate-45"><Plus className="size-4" aria-hidden="true" /></span>
                </summary>
                <p className="max-w-2xl pb-6 pr-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="mt-12 sm:mt-16" data-testid="additive-resources">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">Explore more Sláinte tools</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
            {resources.map(({ title, copy, to, icon: Icon }) => (
              <Link key={title} to={to} aria-label={`Explore ${title}`} className="group flex flex-col items-center rounded-3xl border border-border/60 bg-card px-6 py-8 text-center transition-colors hover:border-primary/30 hover:bg-surface/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <span className="flex size-16 items-center justify-center rounded-2xl bg-surface text-primary"><Icon className="size-8" strokeWidth={1.7} aria-hidden="true" /></span>
                <h3 className="mt-4 text-xl font-extrabold text-primary">{title}</h3>
                <p className="mt-2 max-w-xs flex-1 text-sm leading-relaxed text-muted-foreground sm:text-base">{copy}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
              </Link>
            ))}
          </div>
        </div>
        <p className="mx-auto mt-10 max-w-3xl text-center text-base leading-loose text-muted-foreground">
          Looking for the full picture? Discover the{" "}
          <Link to="/scan" className="rounded-lg bg-surface px-2 py-1 font-extrabold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">Sláinte app</Link>{" "}
          and our{" "}
          <Link to="/methodology" search={{ category: "food" }} className="rounded-lg bg-surface px-2 py-1 font-extrabold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">Scoring Methodology</Link>.
        </p>
      </div>
    </section>
  );
}