import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpenText,
  CircleHelp,
  ListChecks,
  Search,
} from "lucide-react";
import { ArticleImage, DataTable, Prose, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_BANDS, SCORE_WEIGHTS } from "@/services/score/thresholds";
import scannerHero from "@/assets/journal/food-scanner-apps-ireland.jpg";
import scannerExplained from "@/assets/journal/scanner-score-explained.jpg";

const title = "Best Food Scanner Apps in Ireland: A 2026 Guide | Sláinte";
const description =
  "Compare the best food scanner apps available in Ireland in 2026, including Yuka, Open Food Facts, Fooducate and Sláinte. Learn how their scores differ and what to check before trusting a result.";
const path = "/learn/food-scanner-apps-ireland";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Food Scanner Apps in Ireland", to: path },
];

const faqs = [
  {
    q: "Is there a food scanner app for Ireland?",
    a: "Yes. Several international apps can recognise products sold in Ireland, while Sláinte is built specifically around Irish and UK shopping. Coverage still varies by product, so every app should show when its data is incomplete.",
  },
  {
    q: "Can I scan food with my phone?",
    a: "Yes. A food scanner uses your phone camera to read the barcode. The app then matches that barcode to a product record and presents the nutrition, ingredients or score it has available.",
  },
  {
    q: "Is Yuka available in Ireland?",
    a: "Yuka can be used in Ireland, although its coverage is strongest in the markets where its community and product catalogue are largest. Irish own-brand and smaller local products may be less consistently represented.",
  },
  {
    q: "How accurate are food scanner scores?",
    a: "A score is only as reliable as the label data and method behind it. Check whether the product is the correct variant, whether the figures are current, and whether the app explains how nutrition, ingredients and processing affected the result.",
  },
  {
    q: "Does Sláinte only scan Irish products?",
    a: "No. Sláinte focuses on products Irish shoppers are likely to encounter, but it can also recognise many international foods, drinks, cosmetics and household products when reliable data is available.",
  },
  {
    q: "Can a food scanner replace medical or dietary advice?",
    a: "No. A scanner is a shopping aid, not a diagnosis or a personalised nutrition plan. Allergies, medical conditions, pregnancy, medication and individual dietary needs should be discussed with an appropriate healthcare professional.",
  },
  {
    q: "Is Open Food Facts the same as Yuka?",
    a: "No. Open Food Facts is an open, collaborative product database that makes records available for reuse. Yuka is a consumer app with its own proprietary scoring method built on top of product data.",
  },
  {
    q: "What happens if a scan doesn't return a result?",
    a: "A missing or incomplete record usually means the app does not yet have reliable data for that barcode, not that the product is being hidden from you. Treat a blank result as a prompt to check the pack directly.",
  },
];

const questions = [
  {
    title: "What is in it?",
    body: "The nutrition, ingredients and additives should be visible, not hidden behind one number.",
    icon: ListChecks,
    tone: "bg-risk-free/10 text-risk-free",
  },
  {
    title: "Why that score?",
    body: "A useful result names the factors that raised or lowered the rating in ordinary language.",
    icon: CircleHelp,
    tone: "bg-risk-low/10 text-risk-low",
  },
  {
    title: "What should I watch?",
    body: "Sugar, salt, saturated fat, sweeteners and ingredient concerns need context, not alarmism.",
    icon: AlertTriangle,
    tone: "bg-risk-moderate/10 text-risk-moderate",
  },
  {
    title: "Is there a better option?",
    body: "Comparisons should be within a useful category, not between foods that serve completely different purposes.",
    icon: ArrowLeftRight,
    tone: "bg-risk-high/10 text-risk-high",
  },
];

const weightItems = [
  {
    label: "Nutrition",
    value: SCORE_WEIGHTS.nutrition,
    body: "The declared nutritional profile, including sugar, salt, saturated fat, fibre and protein.",
    fill: "bg-risk-free",
  },
  {
    label: "Ingredients",
    value: SCORE_WEIGHTS.ingredients,
    body: "The ingredient list and the level of concern attached to recognised additives.",
    fill: "bg-risk-moderate",
  },
  {
    label: "Processing and quality",
    value: SCORE_WEIGHTS.quality,
    body: "Signals such as processing level and how complete and verifiable the product record is.",
    fill: "bg-accent-foreground",
  },
];

export const Route = createFileRoute("/learn/food-scanner-apps-ireland")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({
        headline: "Best Food Scanner Apps in Ireland: A 2026 Guide",
        description,
        path: "/learn/food-scanner-apps-ireland", reviewed: "2026-12-15",
      }),
      faqJsonLd(faqs),
    ],
  }),
  component: FoodScannerAppsIrelandPage,
});

function FoodScannerAppsIrelandPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1="Best Food Scanner Apps in Ireland: A 2026 Guide"
        lead="Four popular tools, four different ways of turning a label into an answer."
        intro={
          <>
            <p>
              Food scanner apps promise to make sense of a supermarket shelf in seconds. Point
              your phone at a barcode and you may get a score, an ingredient assessment, a
              nutrition lesson or the raw label data. Those are not the same thing.
            </p>
            <p>
              This guide compares Yuka, Open Food Facts, Fooducate and Sláinte for shoppers in
              Ireland. It looks at what each app is best at, why their scores can disagree and
              what a result can never tell you on its own.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={scannerHero}
        alt="Illustration of a phone scanning barcodes on milk, oats, yoghurt, beans and an apple beside four coloured score markers"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="What is a food scanner app?">
        <p>
          A food scanner app reads the barcode printed on a product and looks for the matching
          record in a database. The barcode itself contains an identifier, not a hidden nutrition
          report. Everything you see after the scan comes from data the app has matched to that
          identifier.
        </p>
        <p>
          That distinction matters. A fast scan does not guarantee that the record is complete,
          current or even the right flavour. Packaging changes, recipes are reformulated and the
          same brand can sell similar products with very different labels. A responsible scanner
          makes uncertainty visible instead of filling gaps with a confident-looking score.
        </p>
        <p>
          The best apps do more than repeat a nutrition table. They reduce the effort of reading
          the pack while preserving enough detail for you to understand the answer. In practice,
          a useful scanner should answer four questions.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {questions.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="rounded-[2rem] border border-border bg-card p-6">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full ${item.tone}`}>
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-xl font-extrabold leading-tight text-primary">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </article>
              );
            })}
          </div>
        </Reveal>
      </Section>

      <Prose title="The best food scanner apps available in Ireland" tone="card">
        <p>
          There is no universal winner because the four apps below were built for different jobs.
          A large product catalogue, open data, nutrition education and local relevance are all
          valuable, but they lead to different experiences and different answers.
        </p>
        <h3>Yuka: strong international reach</h3>
        <p>
          Yuka is probably the best-known consumer barcode scanner in Europe. Its appeal is
          immediate: a scan produces a simple score, a colour and short reasons, with alternatives
          where the catalogue supports them. Its large international database makes it useful for
          travellers and for shoppers who regularly buy multinational brands.
        </p>
        <p>
          Yuka uses its own scoring method, so its number should be read as Yuka's assessment, not
          as an official European health rating. Coverage can also vary by market. A familiar
          international product may be richly documented while an Irish own-brand line or a small
          local producer has limited data.
        </p>
        <h3>Open Food Facts: best for open product data</h3>
        <p>
          Open Food Facts is a collaborative, open database rather than only a consumer rating
          app. It exposes nutrition, ingredient lists, allergens, labels, packaging information
          and classifications contributed by its community. Researchers, developers and curious
          shoppers can inspect far more of the underlying record than most polished scanners show.
        </p>
        <p>
          Openness is its great strength and its main consideration. Records are community-built,
          so completeness and freshness differ from one barcode to the next. It is excellent when
          you want raw data and provenance, but it can demand more interpretation than a shopper
          wants in the middle of a busy aisle.
        </p>
        <h3>Fooducate: strongest on nutrition education</h3>
        <p>
          Fooducate is designed to help people learn what nutrition labels mean. It combines
          product grades with explanations and food tracking, putting more emphasis on education
          and personal eating patterns than on a European supermarket catalogue alone.
        </p>
        <p>
          Its roots and product coverage are more closely associated with the United States, where
          labels, serving conventions and available products differ from Ireland. It can still be
          useful as a learning tool, but shoppers should check that the scanned record matches the
          Irish or European pack in their hand.
        </p>
        <h3>Sláinte: built around Irish and UK shopping</h3>
        <p>
          Sláinte focuses on products Irish shoppers encounter, including Irish brands, UK imports,
          supermarket own labels and international staples. It scans food and drinks as well as
          cosmetics and household products, while keeping nutrition-only controls away from items
          where they do not belong.
        </p>
        <p>
          Its method is published and each scored product explains what raised or lowered the
          result. The four bands run from Excellent to Bad, and products without enough reliable
          information remain unscored. The aim is not to replace the label with a verdict. It is
          to make the label quicker to understand and make alternatives easier to compare.
        </p>
        <p>
          <Link to="/scan" className="font-semibold text-primary underline underline-offset-4">
            Scan a product
          </Link>{" "}
          from your own shop and check whether the result matches the pack in your hand.
        </p>
      </Prose>

      <DataTable
        caption="Food scanner apps compared for Irish shoppers"
        headers={["App", "Main focus", "Strongest use", "Consideration in Ireland"]}
        rows={[
          ["Yuka", "Simple consumer rating", "Large international branded-product catalogue", "Local and own-brand coverage can vary"],
          ["Open Food Facts", "Open product database", "Inspecting raw label data and provenance", "Community records vary in completeness"],
          ["Fooducate", "Nutrition education", "Learning how nutrition choices fit into a wider diet", "More closely aligned with the US market"],
          ["Sláinte", "Ireland and UK focused explanations", "Understanding scores and comparing familiar local products", "A newer catalogue than the largest global databases"],
        ]}
        note="Catalogue size changes constantly. Whatever app you use, confirm the product name, pack size and ingredient list before relying on the result."
      />

      <Prose title="Which app suits which job?" tone="card">
        <p>
          There is no single best answer, but your priority usually points to a particular app.
        </p>
        <ul>
          <li><strong>Irish product context:</strong> Sláinte is built around Irish and UK shopping.</li>
          <li><strong>Open, inspectable product data:</strong> Open Food Facts publishes its records for reuse.</li>
          <li><strong>A clearly published scoring method:</strong> Yuka documents how its score is calculated.</li>
          <li><strong>Food tracking alongside scanning:</strong> Fooducate combines grades with a food diary.</li>
          <li><strong>Ingredient explanations rather than a single number:</strong> look for an app that shows its reasoning, not only a score.</li>
        </ul>
        <p>
          Do not treat any of these as an overall category winner. Each point reflects a specific,
          checkable feature rather than a verdict on which app is best in every situation.
        </p>
      </Prose>

      <Prose title="Why Irish shoppers need local context" tone="surface">
        <p>
          Ireland shares EU food-labelling rules, but its supermarket shelves are a particular mix
          of Irish producers, UK brands, European imports and multinational products. A scanner
          built around another market may recognise the brand while matching the wrong recipe or
          missing the Irish variant entirely.
        </p>
        <p>
          This matters for more than obscure products. Supermarket own labels account for a large
          part of an ordinary weekly shop. Milk, bread, butter, yoghurt, cereals, sauces and ready
          meals can change supplier or recipe while the front of the pack remains familiar. Smaller
          Irish producers may publish excellent label information without appearing in a global
          catalogue at all.
        </p>
        <p>
          Units and wording matter too. Irish and EU labels standardise nutrition per 100 g or 100
          ml, declare salt rather than sodium and emphasise regulated allergens in the ingredient
          list. An app designed around US serving sizes and sodium values has to translate that
          context correctly before the comparison is useful.
        </p>
      </Prose>

      <ArticleImage
        src={scannerExplained}
        alt="Illustration showing a detailed ingredient label being interpreted through nutrition, ingredient and processing factors before reaching four score bands on a phone"
        caption="A score is the end of an interpretation process. The useful part is seeing what went into it."
      />

      <Prose title="Why two scanners can give the same food different scores">
        <p>
          There is no universal food scanner score. Apps choose their own weighting, ingredient
          rules, additive classifications, processing criteria, category adjustments and cut-off
          points. Two methods can begin with the same label and reach different numbers without
          either app misreading the barcode.
        </p>
        <p>
          One method may put most of its weight on sugar, salt and saturated fat. Another may apply
          a stronger penalty to additives or ultra-processing. A third may reward protein heavily,
          compare only within a product category or cap certain products so they cannot receive a
          top rating. Even the decision to score per 100 g rather than per serving changes how a
          product appears.
        </p>
        <p>
          The important question is therefore not simply, "Which number is right?" Ask whether the
          method is public, consistent and suited to what you want to know. A transparent score can
          be challenged and understood. A hidden score asks you to trust the result without showing
          the judgement behind it.
        </p>
      </Prose>

      <Prose title="Test a scanner on the products you actually buy" tone="surface">
        <p>
          A practical way to choose between apps is to try one on your own shopping rather than on
          an abstract global catalogue. Pick five products you buy regularly and, for each one, ask:
        </p>
        <ul>
          <li>Did it identify the exact product and variant?</li>
          <li>Did the ingredients match the pack in your hand?</li>
          <li>Was the nutrition information complete?</li>
          <li>Did it explain what it was showing, not just display a number?</li>
          <li>What happened when information was missing?</li>
        </ul>
        <p>
          That tells you more about how useful a scanner will be to you than any claim about overall
          database size.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-accent-foreground/80">
              Inside the Sláinte method
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
              Three parts, one explainable score
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              These values come directly from the same source used by the scoring engine.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {weightItems.map((item) => (
              <article key={item.label} className="rounded-[2rem] border border-border bg-background p-6">
                <p className="text-4xl font-extrabold tabular-nums text-primary">
                  {Math.round(item.value * 100)}%
                </p>
                <h3 className="mt-2 text-lg font-extrabold text-primary">{item.label}</h3>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div className={`h-full rounded-full ${item.fill}`} style={{ width: `${item.value * 100}%` }} />
                </div>
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <h2 className="text-center text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
            The four Sláinte score bands
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {SCORE_BANDS.map((item) => (
              <article key={item.band} className={`rounded-[2rem] border ${item.ring} ${item.soft} p-6`}>
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className={`text-xl font-extrabold ${item.text}`}>{item.band}</h3>
                  <p className={`text-sm font-extrabold tabular-nums ${item.text}`}>{item.range}</p>
                </div>
                <p className="mt-3 font-bold text-primary">{item.verdict}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Should you trust a food scanner score?">
        <p>
          Trust it as a structured opinion, not as a medical fact. A good scanner can consistently
          process information that is tedious to compare by hand. It can point out a high salt
          level, show that sugar appears several times in an ingredient list, or distinguish a
          plain product from a heavily formulated one. That is useful evidence at the moment of
          choice.
        </p>
        <p>
          It cannot know everything about your diet. A low-scoring food may still have a place in
          an overall eating pattern, and a high-scoring product is not permission to eat unlimited
          amounts. Scores also cannot account for allergies, coeliac disease, diabetes, kidney
          disease, pregnancy, medication or personal nutritional requirements unless the app has
          a specific, medically sound feature for that purpose.
        </p>
        <p>
          Before acting on a result, check the product identity, the completeness of the record and
          the explanation. If the app cannot show why it reached the number, treat the number as a
          prompt to inspect the pack rather than the final word.
        </p>
      </Prose>

      <Prose title="So, which food scanner app is best in Ireland?" tone="card">
        <p>The honest answer depends on what you need:</p>
        <ul>
          <li><strong>Choose Yuka</strong> if broad international brand coverage and a quick consumer rating matter most.</li>
          <li><strong>Choose Open Food Facts</strong> if you want open data, detailed records and the ability to inspect where information came from.</li>
          <li><strong>Choose Fooducate</strong> if nutrition education and understanding eating patterns are your main goals.</li>
          <li><strong>Choose Sláinte</strong> if you want an Ireland-focused catalogue, transparent scoring explanations and comparisons across familiar food, cosmetic and household products.</li>
        </ul>
        <p>
          You do not have to use only one. Open product data can be valuable for checking a label,
          while a locally focused app may make the result easier to apply in an Irish supermarket.
          The best scanner is the one that recognises the exact product, shows its working and
          helps you make a more informed choice without pretending the answer is universal.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
              <BookOpenText className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Frequently asked questions</h2>
          </div>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {faqs.map((item) => (
              <article key={item.q} className="py-7">
                <h3 className="flex gap-3 text-lg font-extrabold leading-tight text-primary sm:text-xl">
                  <Search className="mt-0.5 h-5 w-5 shrink-0 text-accent-foreground" aria-hidden />
                  {item.q}
                </h3>
                <p className="mt-3 pl-8 text-base leading-relaxed text-muted-foreground">{item.a}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Takeaways
        items={[
          "A barcode identifies a product. The quality of the result depends on the database record matched to it.",
          "Yuka, Open Food Facts, Fooducate and Sláinte serve different needs, so there is no universal best app.",
          "Scores differ because apps use different weights, ingredient rules, processing criteria and thresholds.",
          "For Irish shoppers, local product coverage and correct EU label interpretation matter as much as catalogue size.",
          "A food scanner is a shopping aid, not a medical diagnosis or a substitute for personalised advice.",
        ]}
      />
    </PageShell>
  );
}