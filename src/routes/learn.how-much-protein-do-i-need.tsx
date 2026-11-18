import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ScanLine } from "lucide-react";
import { ArticleFaq, DataTable, Prose } from "@/components/nura/article";
import { BackLink, JournalByline, PageShell, RelatedLinks } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { ProteinCalculator, ProteinResultCta } from "@/components/nura/protein-calculator";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { JOURNAL, formatDate } from "@/lib/journal";
import { GOALS, GOAL_ORDER, PROTEIN_DAY, dayProtein, mealProtein, rangeRows } from "@/lib/protein-calculator";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";
import hero from "@/assets/journal/protein-calculator/protein-calculator-hero.webp.asset.json";
import hero16x9 from "@/assets/journal/protein-calculator/protein-calculator-hero-16x9.jpg.asset.json";
import hero4x3 from "@/assets/journal/protein-calculator/protein-calculator-hero-4x3.jpg.asset.json";
import hero1x1 from "@/assets/journal/protein-calculator/protein-calculator-hero-1x1.jpg.asset.json";
import glenisk from "@/assets/journal/protein-calculator/scan-5099649001405.webp.asset.json";
import fulfil from "@/assets/journal/protein-calculator/scan-5391532122168.webp.asset.json";

const path = "/learn/how-much-protein-do-i-need";
const url = `https://tryslainte.com${path}`;
const headline = "How Much Protein Do You Actually Need?";
const title = "How Much Protein Do I Need? Free Protein Calculator | Sláinte";
const description =
  "Use our free protein calculator to estimate how much protein you need each day for general health, muscle gain or fat loss based on your body weight.";
const ogTitle = "How Much Protein Do I Need? | Sláinte Protein Calculator";
const ogDescription =
  "Calculate your daily protein target based on your body weight and goal, then see what that amount actually looks like in food.";
const heroAlt = "High-protein foods including eggs, yogurt, chicken, salmon, oats and lentils";
const images = [hero1x1.url, hero4x3.url, hero16x9.url];

const faqs = [
  { q: "How much protein do I need every day?", a: "Protein requirements vary by body weight, activity level and goal. For healthy adults, the EFSA population reference intake is 0.83g/kg/day, while active people often choose higher intakes." },
  { q: "Is 100g of protein enough?", a: "It depends on your body weight and goal. For a 60kg person, 100g is about 1.67g/kg. For a 100kg person, it is 1g/kg." },
  { q: "How much protein do I need to build muscle?", a: "A practical range for someone resistance training regularly is approximately 1.6 to 2.0g/kg/day." },
  { q: "How much protein should I eat to lose weight?", a: "If you are resistance training while dieting, a higher protein intake can help support muscle retention. A practical range for many active adults is around 1.6 to 2.2g/kg/day." },
  { q: "Do I need protein shakes?", a: "No. Protein shakes are simply a convenient way of consuming protein. You can meet your target entirely through normal food." },
  { q: "Is protein timing important?", a: "Total daily intake is generally more important than rushing to consume protein immediately after a workout. Spreading protein across the day is a practical approach." },
  { q: "Can I eat too much protein?", a: "More is not automatically better. Very high protein intakes can also crowd other important foods out of the diet. People with medical conditions affecting their dietary protein requirements should get individual professional advice." },
];

const toc = [
  { label: "How much protein do I need?", to: "#why-numbers-differ" },
  { label: "Protein for muscle gain", to: "#muscle-gain" },
  { label: "Protein for fat loss", to: "#fat-loss" },
  { label: "Protein per meal", to: "#protein-in-food" },
  { label: "Do you need protein after training?", to: "#protein-timing" },
  { label: "Are high-protein foods actually healthy?", to: "#high-protein-foods" },
  { label: "Is more protein always better?", to: "#more-protein" },
  { label: "FAQs", to: "#faqs" },
];

export const Route = createFileRoute("/learn/how-much-protein-do-i-need")({
  head: () => {
    const base = pageHead({ title, description, path, type: "article" });
    const meta = base.meta.map((entry) =>
      entry["property"] === "og:title"
        ? { property: "og:title", content: ogTitle }
        : entry["property"] === "og:description"
          ? { property: "og:description", content: ogDescription }
          : entry,
    );
    return {
      meta: [
        ...meta,
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: heroAlt },
        { name: "twitter:title", content: ogTitle },
        { name: "twitter:description", content: ogDescription },
      ],
      links: base.links,
      scripts: [
        breadcrumbJsonLd([
          { label: "Home", to: "/" },
          { label: "Journal", to: "/media" },
          { label: "How Much Protein Do I Need?", to: path },
        ]),
        articleJsonLd({ headline, description, path, reviewed: JOURNAL[path]?.updated ?? "2026-11-18", images }),
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": url,
            url,
            name: title,
            description,
            primaryImageOfPage: { "@type": "ImageObject", url: new URL(hero16x9.url, "https://tryslainte.com").toString(), width: 1600, height: 900 },
          }),
        },
      ],
    };
  },
  component: ProteinCalculatorPage,
});

function useReadDepth() {
  useEffect(() => {
    const fired = new Set<number>();
    const onScroll = () => {
      const doc = document.documentElement;
      const depth = (window.scrollY + window.innerHeight) / doc.scrollHeight;
      for (const mark of [50, 90] as const) {
        if (depth >= mark / 100 && !fired.has(mark)) {
          fired.add(mark);
          track(mark === 50 ? "protein_article_50_percent" : "protein_article_90_percent");
        }
      }
      if (fired.size === 2) window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
}

const textLink = "font-bold text-primary underline underline-offset-2 hover:text-accent-foreground";

function ProteinCalculatorPage() {
  useReadDepth();
  const entry = JOURNAL[path];
  const total = dayProtein(PROTEIN_DAY);

  return (
    <PageShell>
      <BackLink />
      <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl px-5 pt-5 sm:px-8">
        <ol className="flex flex-wrap items-center gap-2 text-xs font-bold text-muted-foreground">
          <li><a href="/" className="hover:text-primary">Home</a></li>
          <li aria-hidden>/</li>
          <li><a href="/media" className="hover:text-primary">Journal</a></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-primary">How Much Protein Do I Need?</li>
        </ol>
      </nav>

      <section className="bg-background px-5 pb-14 pt-6 sm:px-8 sm:pb-20 sm:pt-10">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-8">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-accent-foreground/80">
              Sláinte Journal · Protein Guide
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.02] text-primary sm:text-5xl lg:text-6xl">
              {headline}
            </h1>
            <JournalByline />
            <p className="mt-5 text-lg leading-snug text-muted-foreground">
              Your protein needs depend mainly on your body weight, activity and goal.{" "}
              <strong className="text-primary">Use the calculator below to get a practical daily target in seconds.</strong>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild className="h-12 rounded-full px-6 text-base font-bold lg:hidden">
                <a href="#protein-calculator">Calculate my protein</a>
              </Button>
              <a href="#why-numbers-differ" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary underline underline-offset-4 hover:text-accent-foreground">
                Skip to the guide <ArrowDown className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ProteinCalculator />
            <ProteinResultCta />
          </div>

          <div className="space-y-4 text-base leading-relaxed text-muted-foreground sm:text-lg lg:col-start-1 lg:row-start-2 lg:self-start">
            <p>You train. You buy the high-protein yogurt. Maybe you throw in a protein shake after the gym.</p>
            <p>But are you actually getting enough protein?</p>
            <p>Or are you spending extra money on products labelled “high protein” when you already get plenty?</p>
            <img
              src={hero.url}
              alt={heroAlt}
              width={1200}
              height={675}
              loading="eager"
              decoding="async"
              className="!mt-8 aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
            />
          </div>
        </div>
      </section>

      <Section tone="surface" className="py-12 sm:py-16">
        <nav aria-labelledby="toc-heading" className="mx-auto max-w-3xl rounded-[2rem] border border-border bg-card p-6 sm:p-8">
          <h2 id="toc-heading" className="text-xl font-extrabold text-primary sm:text-2xl">In this guide</h2>
          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {toc.map((item, index) => (
              <li key={item.to}>
                <a href={item.to} className="flex items-center gap-3 rounded-2xl px-2 py-2 text-base font-bold text-primary hover:bg-secondary">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/25 text-xs font-extrabold text-accent-foreground">{index + 1}</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </Section>

      <Prose id="why-numbers-differ" title="So why does everyone give you a different protein number?">
        <p>Because there isn't one protein target that makes sense for everybody.</p>
        <p>The amount needed to meet the basic protein requirements of a generally healthy adult is different from the amount someone might choose when lifting weights four times a week or trying to hold onto muscle while losing weight.</p>
        <p>The European Food Safety Authority sets the adult Population Reference Intake at <strong>0.83g of protein per kilogram of body weight per day</strong>.</p>
        <p>For a 70kg adult, that's roughly <strong>58g per day.</strong></p>
        <p>But that's a population reference intake. It isn't specifically a muscle-building target.</p>
        <p>Research looking at resistance training suggests higher protein intakes can support muscle development, with benefits for many people appearing to level off at around <strong>1.6g/kg/day</strong>.</p>
        <p>That's why context matters. If you want the longer background on EFSA's figure and what it means for Irish shoppers, read <a className={textLink} href="/learn/how-much-protein-per-day">how much protein you need per day</a>.</p>
      </Prose>

      <Prose id="muscle-gain" title="How much protein do you need to build muscle?" tone="card">
        <p>Resistance training provides the stimulus.</p>
        <p>Protein gives your body the amino acids required to repair and build tissue.</p>
        <p>For someone regularly resistance training, a practical starting range is:</p>
        <p className="text-4xl font-extrabold leading-none text-primary sm:text-5xl">1.6-2.0g/kg/day</p>
      </Prose>
      <DataTable
        caption="Building muscle: daily range by body weight"
        headers={["Body weight", "Daily range"]}
        rows={rangeRows("muscle", [60, 70, 80, 90, 100]).map((row) => [`${row.kg}kg`, `${row.minimum}-${row.maximum}g`])}
      />
      <Prose>
        <p>You don't need to immediately aim for the highest number.</p>
        <p>If you're 80kg and currently averaging 80g of protein, consistently moving towards 125 to 130g may matter far more than obsessing over whether you reached exactly 160g.</p>
      </Prose>

      <ProteinDay total={total} />

      <Prose id="fat-loss" title="How much protein should you eat when trying to lose fat?" tone="card">
        <p>When someone says they want to lose weight, what they usually mean is that they want to lose body fat.</p>
        <p>They generally don't want to lose the muscle they've worked to build.</p>
        <p>During a calorie deficit, resistance training and sufficient protein can help support retention of lean mass.</p>
        <p>A practical range for many active adults is:</p>
        <p className="text-4xl font-extrabold leading-none text-primary sm:text-5xl">1.6-2.2g/kg/day</p>
        <p>But protein doesn't override energy balance.</p>
        <p>Eating more protein does not automatically cause fat loss. If fat loss is the goal, overall calorie intake still matters.</p>
      </Prose>

      <Prose id="protein-timing" title="Do you need protein immediately after your workout?">
        <p>Probably not.</p>
        <p>There isn't a tiny window where your workout suddenly becomes pointless because you didn't drink a protein shake within 30 minutes.</p>
        <p>For most people, <strong>total protein intake across the day matters more than racing towards a shaker immediately after training.</strong></p>
        <p>Spreading protein across several meals can still be useful.</p>
      </Prose>
      <ProteinSpread />

      <Prose id="high-protein-foods" title="“High protein” doesn't automatically mean healthy" tone="card">
        <p>Protein is now everywhere. Protein cereal. Protein bars. Protein puddings. Protein crisps. Protein chocolate. Protein coffee.</p>
        <p>Some of these products can be genuinely useful. Others are simply more expensive versions of foods you were already eating.</p>
        <p>A large protein number on the front of a packet doesn't tell you everything about the product. You should still consider:</p>
        <ul>
          <li>overall calories</li>
          <li>fibre</li>
          <li>sugars</li>
          <li>saturated fat</li>
          <li>ingredients</li>
          <li>additives</li>
          <li>portion size</li>
          <li>overall nutritional quality</li>
        </ul>
        <p>We've compared the labels on <a className={textLink} href="/learn/are-protein-puddings-healthy-ireland">supermarket protein puddings</a>, <a className={textLink} href="/learn/best-protein-bars-ireland-compared">popular protein bars</a> and <a className={textLink} href="/learn/best-high-protein-yoghurts-ireland">high-protein yoghurts</a>, and asked whether <a className={textLink} href="/learn/protein-yoghurt">protein yoghurt is better than normal yoghurt</a>.</p>
        <p>That is one of the reasons Sláinte exists. Instead of judging a product based on the loudest claim on the front of the packet, Sláinte helps you look at the product as a whole.</p>
      </Prose>

      <ScanComparison />

      <Prose id="more-protein" title="Is more protein always better?">
        <p>No.</p>
        <p>Protein is important, but once you're consistently eating enough to support your goal, continuing to push the number higher doesn't automatically create more muscle.</p>
        <p>A good diet still needs room for:</p>
        <ul>
          <li>fruit</li>
          <li>vegetables</li>
          <li>fibre</li>
          <li>carbohydrates</li>
          <li>healthy fats</li>
          <li>micronutrients</li>
        </ul>
        <p>If you're trying to eat enormous amounts of protein because somebody on social media told you to, while everything else in your diet suffers, you've probably missed the point.</p>
        <p>Your protein target should help structure your diet. It shouldn't turn eating into a maths exam.</p>
      </Prose>

      <QuickAnswer />

      <div id="faqs" className="scroll-mt-20">
        <ArticleFaq items={faqs} />
      </div>

      <FinalCta />

      <RelatedLinks
        title="Keep reading"
        links={[
          { label: "How much protein do you need per day?", to: "/learn/how-much-protein-per-day" },
          { label: "High protein doesn't always mean healthy", to: "/learn/high-protein" },
          { label: "Are protein puddings healthy?", to: "/learn/are-protein-puddings-healthy-ireland" },
          { label: "Protein yoghurt vs normal yoghurt", to: "/learn/protein-yoghurt" },
          { label: "Are protein bars healthy?", to: "/learn/protein-bars" },
          { label: "Is supermarket chicken pumped with water?", to: "/learn/added-water-in-chicken-ireland" },
          { label: "Aldi vs Lidl high-protein ranges", to: "/learn/aldi-vs-lidl-protein-products-ireland" },
        ]}
      />

      <Section>
        <Reveal className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">Sources & further reading</h2>
          <ul className="mt-5 space-y-3 text-sm leading-snug text-muted-foreground sm:text-base">
            {(entry?.sources ?? []).map((source) => (
              <li key={source.href}>
                <a className="font-bold text-primary underline" href={source.href} rel="nofollow noopener" target="_blank">
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            Sláinte didn't carry out these studies. This guide summarises published guidance and is written by Sláinte Editorial.
          </p>
          {entry ? (
            <p className="mt-4 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Last updated: <time dateTime={entry.updated}>{formatDate(entry.updated)}</time>
            </p>
          ) : null}
        </Reveal>
      </Section>
    </PageShell>
  );
}

function ProteinDay({ total }: { total: number }) {
  return (
    <Section id="protein-in-food" tone="surface" className="scroll-mt-16">
      <Reveal className="mx-auto max-w-5xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-accent-foreground/80">Protein per meal</p>
        <h2 className="mt-2 text-3xl font-extrabold leading-[1.08] text-primary sm:text-4xl">What 120g of protein can look like</h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          One ordinary day, four meals, no shakes. Every figure below comes from the product's own label, worked out for the amount shown.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROTEIN_DAY.map((meal) => (
            <article key={meal.meal} className="flex flex-col rounded-[1.8rem] border border-border bg-card p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-foreground/80">{meal.meal}</p>
              <h3 className="mt-2 text-lg font-extrabold leading-tight text-primary">{meal.dish}</h3>
              <ul className="mt-4 flex-1 space-y-3">
                {meal.foods.map((food) => (
                  <li key={food.food} className="text-sm leading-snug">
                    <span className="block font-bold text-foreground">{food.food}</span>
                    <span className="flex justify-between gap-2 text-muted-foreground">
                      <span>{food.amount}</span>
                      <span className="font-bold tabular-nums text-primary">{food.protein.toFixed(1)}g</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-border pt-3 text-right text-2xl font-extrabold tabular-nums text-primary">
                {mealProtein(meal).toFixed(1)}g
              </p>
            </article>
          ))}
        </div>
        <div className="mt-5 flex flex-col items-start justify-between gap-2 rounded-[1.8rem] bg-primary px-6 py-5 text-primary-foreground sm:flex-row sm:items-center">
          <p className="text-base font-bold">Total from the foods listed</p>
          <p className="text-3xl font-extrabold tabular-nums">{total.toFixed(1)}g</p>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Protein from Tesco Ireland nutrition listings for each product. Chicken and salmon weights are raw, as sold. Potatoes, greens and anything else on the plate add a little more and aren't counted. Swap in eggs, beans, tofu, lentils or beef to suit how you eat.
        </p>
      </Reveal>
    </Section>
  );
}

function ProteinSpread() {
  const uneven = [
    { meal: "Breakfast", grams: "5g", width: 5 },
    { meal: "Lunch", grams: "10g", width: 12 },
    { meal: "Dinner", grams: "70g", width: 85 },
  ];
  const even = [
    { meal: "Breakfast", grams: "25-30g", width: 34 },
    { meal: "Lunch", grams: "30-35g", width: 40 },
    { meal: "Snack", grams: "20-30g", width: 30 },
    { meal: "Dinner", grams: "30-40g", width: 44 },
  ];
  const Bars = ({ rows, tone }: { rows: typeof even; tone: string }) => (
    <ul className="mt-4 space-y-3">
      {rows.map((row) => (
        <li key={row.meal}>
          <div className="flex justify-between text-sm font-bold text-primary">
            <span>{row.meal}</span>
            <span className="tabular-nums">{row.grams}</span>
          </div>
          <div className="mt-1.5 h-2.5 rounded-full bg-muted">
            <div className={`h-full rounded-full ${tone}`} style={{ width: `${row.width}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
  return (
    <Section className="pt-0 sm:pt-0">
      <Reveal className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
        <article className="rounded-[1.8rem] border border-border bg-card p-6">
          <h3 className="text-lg font-extrabold text-primary">Instead of</h3>
          <Bars rows={uneven} tone="bg-risk-high/70" />
        </article>
        <article className="rounded-[1.8rem] border-2 border-accent/60 bg-card p-6">
          <h3 className="text-lg font-extrabold text-primary">Aim for something more evenly spread</h3>
          <Bars rows={even} tone="bg-accent" />
        </article>
        <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-2">
          These are examples, not targets you have to hit at every meal.
        </p>
      </Reveal>
    </Section>
  );
}

function ScanComparison() {
  const shots = [
    { image: glenisk.url, barcode: "5099649001405", name: "Glenisk Strained Protein Yogurt", verdict: "74 Good" },
    { image: fulfil.url, barcode: "5391532122168", name: "Fulfil Chocolate Brownie Vitamin & Protein Bar", verdict: "24 Bad" },
  ];
  return (
    <Section tone="surface">
      <Reveal className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className="text-3xl font-extrabold leading-[1.08] text-primary sm:text-4xl">
            Two products both sell themselves on protein. Which one is actually better?
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">Protein is only one part of the picture.</p>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Scan food with Sláinte to see its score, understand what is actually in it and find better-scoring alternatives.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild className="h-12 rounded-full px-7 text-base font-bold">
              <Link to="/scan" onClick={() => track("protein_scanner_cta_clicked", { location: "comparison" })}>
                <ScanLine className="h-4 w-4" aria-hidden /> Scan a product
              </Link>
            </Button>
            <a
              href="/methodology?category=food"
              onClick={() => track("protein_methodology_clicked", { location: "comparison" })}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-bold text-primary underline underline-offset-4 hover:text-accent-foreground"
            >
              How the Sláinte Score works <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {shots.map((shot) => (
            <figure key={shot.barcode}>
              <Link to="/product/$barcode" params={{ barcode: shot.barcode }} className="block overflow-hidden rounded-[1.6rem] border-4 border-primary bg-background shadow-[var(--shadow-lift)]">
                <img
                  src={shot.image}
                  alt={`Sláinte app screen for ${shot.name}, scored ${shot.verdict}`}
                  loading="lazy"
                  width={600}
                  height={1118}
                  className="h-auto w-full"
                />
              </Link>
              <figcaption className="mt-3 text-center text-xs font-bold leading-snug text-primary sm:text-sm">
                {shot.name}: {shot.verdict}
              </figcaption>
            </figure>
          ))}
          <p className="col-span-2 text-center text-xs leading-snug text-muted-foreground">
            Screenshots from the Sláinte app. Tap either one to open the full breakdown.
          </p>
        </div>
      </Reveal>
    </Section>
  );
}

function QuickAnswer() {
  const labels: Record<string, string> = {
    general: "General health",
    active: "Active / maintaining muscle",
    muscle: "Building muscle",
    fatLoss: "Losing fat while retaining muscle",
  };
  return (
    <Section tone="card">
      <Reveal className="mx-auto max-w-5xl">
        <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">The simple version</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GOAL_ORDER.map((key) => (
            <article key={key} className="rounded-[1.8rem] border border-border bg-background p-6">
              <h3 className="text-base font-extrabold leading-tight text-primary">{labels[key]}</h3>
              <p className="mt-3 text-3xl font-extrabold tabular-nums text-accent-foreground">
                {GOALS[key].min}-{GOALS[key].max.toFixed(1)}g/kg
              </p>
            </article>
          ))}
        </div>
        <p className="mt-6 text-base font-bold text-primary">These are practical ranges, not precise prescriptions.</p>
        <Button asChild className="mt-6 h-12 rounded-full px-7 text-base font-bold">
          <a href="#protein-calculator">Calculate my protein</a>
        </Button>
      </Reveal>
    </Section>
  );
}

function FinalCta() {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto max-w-3xl rounded-[2rem] bg-primary px-6 py-10 text-center text-primary-foreground sm:px-12 sm:py-14">
        <h2 className="text-3xl font-extrabold leading-[1.08] sm:text-4xl">Your protein target is only part of the picture.</h2>
        <p className="mt-5 text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
          Knowing how much protein you need is useful. Knowing whether the foods you're using to reach it are actually good choices is the next step.
        </p>
        <p className="mt-4 text-lg font-extrabold">Scan it with Sláinte.</p>
        <p className="mt-2 text-base leading-relaxed text-primary-foreground/85">
          Understand the ingredients, nutrition and additives, see your Sláinte Score and find better alternatives.
        </p>
        <div className="mt-8 flex flex-col items-center gap-4">
          <Button asChild className="h-14 rounded-full bg-accent px-9 text-base font-bold text-accent-foreground hover:bg-accent/90">
            <Link to="/scan" onClick={() => track("protein_scanner_cta_clicked", { location: "final" })}>Start scanning</Link>
          </Button>
          <a
            href="/methodology?category=food"
            onClick={() => track("protein_methodology_clicked", { location: "final" })}
            className="text-sm font-bold underline underline-offset-4"
          >
            See how Sláinte scores products
          </a>
        </div>
      </Reveal>
    </Section>
  );
}
