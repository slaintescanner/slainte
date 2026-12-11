import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, ArrowRight, Plus, ScanLine, TrendingUp } from "lucide-react";

const faqs = [
  {
    q: "How does Sláinte score products?",
    a: "Sláinte gives products a score out of 100 using their declared nutrition, ingredients and processing. Food, supplements and cosmetics have methods suited to their labels. Open any scored product to see the reasons behind its result.",
  },
  {
    q: "What ingredients does it check?",
    a: "It reads the saved ingredient list and can explain protein sources, sweeteners, additives, emulsifiers and other ingredients. The breakdown depends on the completeness of the label, so always check the current pack if the recipe has changed or you have an allergy.",
  },
  {
    q: "Is it just for food?",
    a: "No. Sláinte covers food, drinks, supplements and cosmetics. Each category has its own scoring approach because a whey powder, a ready-to-drink shake and a skincare product do not share the same label or nutritional purpose.",
  },
  {
    q: "Can I use it in Ireland and the UK?",
    a: "Yes. Sláinte is built around products found in Ireland and the UK. A barcode match depends on catalogue coverage, but you can provide current pack and label photos when a product is missing or its saved details need correcting.",
  },
  {
    q: "Do I need the app to use Sláinte?",
    a: "No separate download is needed. Sláinte works in your phone or desktop browser. On mobile, allow camera access to scan a barcode, or search by product name. A free account lets you scan and keep your product history.",
  },
];

const tools = [
  {
    title: "Product Scoring",
    copy: "Scan or search products and get an instant Sláinte Score.",
    to: "/scan" as const,
    icon: ScanLine,
    badge: "Free",
  },
  {
    title: "Better Swaps",
    copy: "Find higher-scoring alternatives in the same category.",
    to: "/plus/swaps" as const,
    icon: ArrowLeftRight,
    badge: "Sláinte+",
  },
  {
    title: "Your Insights",
    copy: "Track your scans, spot patterns and make smarter choices.",
    to: "/plus/insights" as const,
    icon: TrendingUp,
    badge: "Sláinte+",
  },
];

export function FitnessFaqTools() {
  return (
    <section aria-labelledby="fitness-faq-title" className="bg-background px-5 pb-16 pt-2 sm:px-8 sm:pb-24" data-testid="fitness-faq-tools">
      <div className="mx-auto max-w-6xl">
        <div className="grid overflow-hidden rounded-[2rem] bg-surface/60 sm:rounded-[2.5rem] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="p-6 sm:p-10 lg:border-r lg:border-border lg:p-12">
            <span className="inline-flex rounded-full bg-card px-4 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">FAQ</span>
            <h2 id="fitness-faq-title" className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-primary sm:text-5xl">
              Your questions,
              <span className="mt-1 block"><span className="rounded-xl bg-card px-2 py-0.5">answered</span></span>
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-muted-foreground">
              Quick answers on how Sláinte works, what it checks and where you can use it.
            </p>
          </div>

          <div className="space-y-3 p-5 pt-0 sm:p-8 sm:pt-0 lg:p-10">
            {faqs.map((faq) => (
              <details key={faq.q} className="group rounded-2xl bg-card px-4 shadow-soft sm:px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-extrabold text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:text-base [&::-webkit-details-marker]:hidden">
                  <span>{faq.q}</span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-open:rotate-45">
                    <Plus aria-hidden="true" className="size-4" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 pr-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="mt-14 sm:mt-16" data-testid="fitness-tools">
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">Explore more Sláinte tools</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
            {tools.map(({ title, copy, to, icon: Icon, badge }) => (
              <Link
                key={title}
                to={to}
                aria-label={`Explore ${title}${badge === "Sláinte+" ? " with Sláinte+" : ""}`}
                className="group flex min-h-72 flex-col rounded-[2rem] border border-border/60 bg-surface/60 p-6 transition-colors hover:border-primary/30 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-card text-primary">
                    <Icon aria-hidden="true" className="size-7" strokeWidth={1.7} />
                  </span>
                  <span className="rounded-full bg-card px-3 py-1.5 text-xs font-bold text-primary">{badge}</span>
                </div>
                <h3 className="mt-6 text-2xl font-extrabold text-primary">{title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">{copy}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary">
                  Explore tool <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
