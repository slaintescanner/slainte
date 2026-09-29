import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/emulsifiers-hero.jpg";
import foods from "@/assets/journal/emulsifiers-foods.jpg";
import evidence from "@/assets/journal/emulsifiers-evidence.jpg";
import label from "@/assets/journal/emulsifiers-label.jpg";

const headline = "Emulsifiers in Food: What Are They and Should You Care?";
const title = `${headline} | Sláinte`;
const description =
  "What emulsifiers like E322 lecithins and E471 do, how they are authorised in Ireland, and what the current gut health evidence actually shows.";
const path = "/learn/emulsifiers";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Emulsifiers in Food", to: path },
];

const examples = [
  ["E322", "Lecithins", "Often found in chocolate and confectionery. Can come from soya or sunflower.", "bg-risk-free/10 text-risk-free"],
  ["E471", "Mono- and diglycerides of fatty acids", "Widely used to help stabilise mixtures and influence texture.", "bg-risk-low/15 text-risk-low"],
  ["E472", "Esters of mono- and diglycerides", "A group of several additives. Neighbouring numbers are not identical substances.", "bg-risk-moderate/10 text-risk-moderate"],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "bg-risk-free", "Sugar, salt, saturated fat, protein and fibre."],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "bg-risk-moderate", "Individual ingredients and recognised additives, including emulsifiers."],
  ["Processing and quality", SCORE_WEIGHTS.quality, "bg-accent-foreground", "Processing signals and how complete the product information is."],
] as const;

const faqs = [
  { q: "What is an emulsifier?", a: "An emulsifier helps substances that don't naturally mix easily form or maintain a mixture. In food, emulsifiers can help create stable textures and prevent ingredients such as fats and water-based components from separating." },
  { q: "What is E322?", a: "E322 identifies lecithins, authorised food additives that can be used as emulsifiers." },
  { q: "What is E471?", a: "E471 identifies mono- and diglycerides of fatty acids, which are authorised food additives used in food manufacturing." },
  { q: "Are emulsifiers bad for your gut?", a: "Research has investigated potential effects of certain emulsifiers on the gut, but evidence differs between individual additives and study types. Much of the early evidence was preclinical, while long-term human evidence remains limited." },
  { q: "Should I avoid all emulsifiers?", a: "Current evidence doesn't justify treating every emulsifier as the same substance or automatically classifying every food containing one as unhealthy. Consider the individual additive and the overall product." },
  { q: "Are emulsifiers E numbers?", a: "Many authorised food emulsifiers have E numbers, although the term \"emulsifier\" describes their technological function rather than one specific substance." },
];

export const Route = createFileRoute("/learn/emulsifiers")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path: "/learn/emulsifiers", reviewed: "2026-09-27" }),
      faqJsonLd(faqs),
    ],
  }),
  component: EmulsifiersPage,
});

function Pull({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function EmulsifiersPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="E322. E471. Lecithins. Mono- and diglycerides."
        intro={
          <>
            <p>
              You'll find emulsifiers in everything from chocolate and sauces to ice cream, bread,
              spreads and some protein products. Their names can make them sound complicated. Their
              job is actually fairly simple: they help ingredients that would otherwise separate
              stay mixed together. Think oil and water.
            </p>
            <p>
              But emulsifiers have also become part of the wider debate around ultra-processed food
              and gut health. So what do they actually do, which ones are you likely to find on
              Irish food labels, and what does the evidence currently tell us?
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of oil and water separated in one glass and smoothly mixed in another, with a blank tag between them"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="What is an emulsifier?">
        <p>
          An emulsifier is a substance that helps substances which don't normally mix easily form
          or maintain a mixture. Oil and water are the classic example. Shake them together and
          they'll temporarily mix. Leave them sitting and they begin to separate again. An
          emulsifier can help keep that mixture more stable.
        </p>
        <p>In food manufacturing, this can help create consistent:</p>
        <ul>
          <li>Texture</li>
          <li>Appearance</li>
          <li>Mouthfeel</li>
          <li>Distribution of ingredients</li>
        </ul>
        <p>
          Emulsifiers are one of the recognised functional classes of food additives under EU food
          rules.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl items-center gap-4 text-center sm:grid-cols-5">
          <div className="rounded-[2rem] bg-risk-moderate/10 p-6 sm:col-span-1">
            <p className="text-2xl font-extrabold text-risk-moderate">Oil + water</p>
          </div>
          <p className="text-3xl font-extrabold text-muted-foreground" aria-hidden>→</p>
          <div className="rounded-[2rem] bg-risk-low/15 p-6">
            <p className="text-2xl font-extrabold text-risk-low">Emulsifier</p>
          </div>
          <p className="text-3xl font-extrabold text-muted-foreground" aria-hidden>→</p>
          <div className="rounded-[2rem] bg-risk-free/10 p-6">
            <p className="text-2xl font-extrabold text-risk-free">Stable mixture</p>
          </div>
          <p className="text-sm font-bold text-muted-foreground sm:col-span-5">
            A salad dressing or sauce that stays smooth instead of splitting.
          </p>
        </Reveal>
      </Section>

      <Prose title="Why are emulsifiers added to food?">
        <p>
          Food isn't always naturally stable. A manufacturer may want a sauce that doesn't separate
          on the supermarket shelf. Chocolate needs the right texture and flow. Ice cream needs a
          consistent structure. Spreads need fats and water-based ingredients to remain evenly
          distributed. Emulsifiers can help achieve those properties.
        </p>
        <p>
          They're not added because food companies randomly want more ingredients on the label.
          They perform a technological function. That doesn't tell you whether the whole product is
          nutritionally strong or weak. It tells you <strong>why that particular ingredient may be
          there</strong>.
        </p>
      </Prose>

      <ArticleImage
        src={foods}
        alt="Illustration of a jar of sauce, a chocolate bar, a tub of ice cream and a tub of spread with swirls showing ingredients kept mixed"
        caption="Different foods. Same problem: keeping ingredients mixed."
      />

      <Prose title="Common emulsifiers you might recognise">
        <p>
          There isn't one ingredient called "emulsifier". It's a functional category containing
          different substances. Some common examples include the three below.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <p className="text-center text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">
            Emulsifier
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {examples.map(([code, name, body, tone]) => (
              <article key={code} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`inline-flex rounded-full px-4 py-2 text-sm font-extrabold ${tone}`}>{code}</span>
                <h3 className="mt-4 text-xl font-extrabold leading-tight text-primary">{name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{body}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Other ingredients with emulsifying functions">
        <p>
          Food formulation is complicated, and some ingredients can perform more than one
          technological role. That's why the word before an additive on the label can be useful.
        </p>
        <Pull>Emulsifier: lecithins</Pull>
        <p>tells you both the ingredient and what it's doing in that particular food.</p>
      </Prose>

      <Prose title="Are all emulsifiers the same?" tone="card">
        <p>
          No. This is one of the most important points. "Emulsifier" describes a{" "}
          <strong>function</strong>. It does not describe one chemical substance. Different
          emulsifiers have different:
        </p>
        <ul>
          <li>Chemical structures</li>
          <li>Sources</li>
          <li>Uses</li>
          <li>Conditions of use</li>
          <li>Evidence bases</li>
        </ul>
        <p>
          So a headline about one particular emulsifier shouldn't automatically be applied to every
          other emulsifier. That's similar to saying one preservative has a particular property,
          therefore every preservative must behave identically. They don't. When evaluating
          additives, the individual substance matters.
        </p>
      </Prose>

      <Prose title="Are emulsifiers allowed in food in Ireland?">
        <p>
          Yes, where they are authorised for that particular use. Food additives in Ireland operate
          under EU food-additive legislation. An additive must be on the EU's authorised list and
          its use must comply with the conditions established for it. Those conditions can include:
        </p>
        <ul>
          <li>Which foods it can be used in</li>
          <li>Maximum permitted quantities where applicable</li>
          <li>Other specific restrictions</li>
        </ul>
        <p>
          So seeing <strong>Emulsifier: E322</strong> doesn't mean a manufacturer has simply chosen
          an unregulated chemical. It identifies an authorised additive being used for a
          technological purpose.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-4 text-center sm:grid-cols-3">
          {[
            ["EU authorisation", "bg-risk-free/10 text-risk-free"],
            ["Permitted food and use", "bg-risk-low/15 text-risk-low"],
            ["Ingredients label in Ireland", "bg-risk-moderate/10 text-risk-moderate"],
          ].map(([step, tone], index) => (
            <div key={step} className={`rounded-[2rem] p-6 ${tone}`}>
              <p className="text-sm font-extrabold">Step {index + 1}</p>
              <p className="mt-2 text-xl font-extrabold">{step}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      <Prose title="What about gut health?">
        <p>
          This is where emulsifiers have received a lot of attention. Researchers have investigated
          whether certain emulsifiers could affect:
        </p>
        <ul>
          <li>The gut microbiome</li>
          <li>Intestinal permeability</li>
          <li>The mucus layer</li>
          <li>Inflammatory processes</li>
        </ul>
        <p>
          There are studies, particularly laboratory and animal studies, that have produced findings
          worth investigating further. But there's an important limitation.
        </p>
        <Pull>
          A lot of the stronger concerns originated from preclinical research rather than long-term
          human trials.
        </Pull>
        <p>
          That matters. Results in cells or animals can help scientists identify potential
          mechanisms. They don't automatically prove that ordinary human consumption causes the same
          effect.
        </p>
      </Prose>

      <ArticleImage
        src={evidence}
        alt="Illustrated evidence pyramid with lab studies at the base, then animal studies, then human studies, and controlled trials at the top"
        caption="Lab studies, animal studies, human observational studies, human controlled trials. Not all evidence answers the same question."
      />

      <Prose title="What does current human research show?">
        <p>
          Human evidence is developing, but it's still much smaller than the amount of discussion
          the topic receives online. A controlled study published in 2026 tested several
          emulsifiers in 60 healthy participants.
        </p>
        <p>
          Researchers observed some changes in microbial composition and lower concentrations of
          short-chain fatty acids with emulsifier supplementation. However, they did{" "}
          <strong>not</strong> find significant differences between emulsifier and placebo groups in
          several measured markers of intestinal inflammation, systemic inflammation or metabolic
          outcomes during the study. The researchers concluded that the findings deserved further
          investigation.
        </p>
        <p>
          That's very different from saying emulsifiers have been proven to damage everyone's gut.
          They haven't.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <h3 className="text-center text-2xl font-extrabold text-primary">Human evidence is still developing</h3>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="rounded-[2rem] bg-risk-moderate/10 p-6 text-center">
              <p className="text-xl font-extrabold text-risk-moderate">Observed</p>
              <p className="mt-2 text-sm font-bold text-muted-foreground">Some microbiome and metabolite changes</p>
            </div>
            <div className="rounded-[2rem] bg-risk-free/10 p-6 text-center">
              <p className="text-xl font-extrabold text-risk-free">Not observed</p>
              <p className="mt-2 text-sm font-bold text-muted-foreground">Significant change in measured inflammatory or metabolic markers</p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Prose title="What about people with Crohn's disease?">
        <p>
          This is another area where strong claims need caution. A small 2025 double-blind feeding
          trial looked at diets higher and lower in emulsifiers in 24 people with active Crohn's
          disease. Over the four-week intervention, researchers did not find a statistically
          significant difference in disease outcomes between the high- and low-emulsifier diets.
        </p>
        <p>
          The study was small and short, so it doesn't settle every question. But it illustrates why
          advice based solely on earlier laboratory or animal research can get ahead of human
          evidence. More research is needed.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-4xl gap-4 text-center sm:grid-cols-3">
          {[
            ["24", "participants", "text-risk-free"],
            ["4", "weeks", "text-risk-low"],
            ["High vs low", "emulsifier diet", "text-risk-moderate"],
          ].map(([big, small, tone]) => (
            <div key={small} className="rounded-[2rem] border border-border bg-background p-6">
              <p className={`text-4xl font-extrabold tabular-nums ${tone}`}>{big}</p>
              <p className="mt-1 text-sm font-bold text-muted-foreground">{small}</p>
            </div>
          ))}
          <p className="text-lg font-extrabold text-accent-foreground sm:col-span-3">
            No significant between-group difference detected.
          </p>
        </Reveal>
      </Section>

      <Prose title="So are emulsifiers bad for you?">
        <p>
          There isn't good evidence to support treating every emulsifier as inherently harmful. That
          doesn't mean emulsifiers have no possible biological effects. And it doesn't mean research
          is finished. It means the evidence needs to be interpreted at the level it actually
          supports.
        </p>
        <p>
          There are many different emulsifiers. Human research on individual additives is still
          developing. And the nutritional quality of a product cannot be determined from the
          presence of one emulsifier alone. That's the useful middle ground.
        </p>
        <Pull>"Emulsifier present" does not mean "product is unhealthy".</Pull>
      </Prose>

      <Prose title="What about ultra-processed foods?" tone="surface">
        <p>
          Emulsifiers are often discussed alongside ultra-processed foods. That's understandable
          because some highly formulated foods contain emulsifiers. But the two concepts shouldn't be
          treated as identical. A food isn't necessarily ultra-processed{" "}
          <strong>simply because one emulsifier appears on the label</strong>.
        </p>
        <p>And knowing that a product contains an emulsifier doesn't tell you:</p>
        <ul>
          <li>How much sugar it contains</li>
          <li>How much salt it contains</li>
          <li>Its saturated fat</li>
          <li>Its fibre</li>
          <li>Its protein</li>
          <li>What the rest of its ingredients are</li>
        </ul>
        <p>Processing information can be useful. It just isn't the only information.</p>
      </Prose>

      <ArticleImage
        src={label}
        alt="Illustration of a chocolate bar wrapper with its ingredients panel under a magnifying glass and one line highlighted"
        caption="Emulsifier: lecithins (E322). Helps ingredients mix and stay dispersed."
      />

      <Prose title="Lecithins are a good example">
        <p>
          Take <strong>E322: lecithins</strong>. The name can look unfamiliar when you see it on a
          chocolate bar. But lecithins are a recognised class of authorised additives used, among
          other functions, as emulsifiers.
        </p>
        <p>The useful information isn't "it has an E number, therefore avoid it". It's:</p>
        <Pull>E322 means lecithins, and they're being used here as an emulsifier.</Pull>
        <p>Once you understand that, the label becomes far less mysterious.</p>
      </Prose>

      <Prose title="E471 is another one you'll see often" tone="card">
        <p>
          <strong>E471</strong> refers to mono- and diglycerides of fatty acids. You'll see it across
          different categories of processed foods. Like other authorised additives, its presence
          tells you about formulation. It does not function as a standalone health score.
        </p>
        <p>If you're comparing two products, look at:</p>
        <ul>
          <li>What else is in them?</li>
          <li>What does the nutrition table say?</li>
          <li>What role does the product play in your diet?</li>
        </ul>
        <p>That's more informative than rejecting or choosing something based solely on E471.</p>
      </Prose>

      <Prose title="Don't score a food from one ingredient">
        <p>
          This principle applies well beyond emulsifiers. A food is a combination of
          characteristics. Which of these two hypothetical products is better?
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <article className="rounded-[2rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">Yoghurt with an emulsifier</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <li>High protein</li>
                <li>Low saturated fat</li>
                <li>Added sugar</li>
                <li>Fruit</li>
                <li>Sweeteners</li>
              </ul>
            </article>
            <article className="rounded-[2rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-high">Food without an emulsifier</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <li>Very high sugar</li>
                <li>Very little fibre or protein</li>
                <li>High saturated fat</li>
              </ul>
            </article>
          </div>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">
            "Contains emulsifier: yes or no" can't answer that. Look at the whole product.
          </p>
        </Reveal>
      </Section>

      <Prose title="How Sláinte treats emulsifiers">
        <p>
          Sláinte doesn't treat the word <strong>emulsifier</strong> as an automatic red flag. Our
          food scoring methodology considers the wider product, so an emulsifier can be identified
          and explained without pretending that its presence alone determines whether the product
          is a good choice. It is one ingredient-level input, not the entire score.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-4xl">
          <div className="flex h-5 overflow-hidden rounded-full">
            {scoreParts.map(([name, weight, color]) => (
              <div key={name} className={color} style={{ width: `${weight * 100}%` }} />
            ))}
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {scoreParts.map(([name, weight, color, body]) => (
              <article key={name} className="rounded-[2rem] border border-border bg-background p-6">
                <span className={`block h-2 w-10 rounded-full ${color}`} />
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-primary">{Math.round(weight * 100)}%</p>
                <h3 className="mt-1 text-lg font-extrabold text-primary">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <QuickSteps
        title="What should you do when you see an emulsifier?"
        items={[
          { title: "Identify it", body: "Is it E322? E471? Something else?" },
          { title: "Understand its function", body: "Why is it in the product?" },
          { title: "Check the rest of the ingredients", body: "What is the product actually made from?" },
          { title: "Check the nutrition", body: "Sugar, saturated fat, salt, fibre and protein may tell you considerably more about the product." },
          { title: "Compare like with like", body: "Two yoghurts. Two breads. Two sauces. Two protein bars. That's where label information becomes genuinely useful." },
        ]}
      />

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "Emulsifiers help ingredients that don't naturally mix stay mixed.",
          '"Emulsifier" describes a function, not one single ingredient.',
          "E322 means lecithins.",
          "E471 means mono- and diglycerides of fatty acids.",
          "Authorised food additives in Ireland operate under EU rules and specified conditions of use.",
          "Research into some emulsifiers and gut health is ongoing.",
          "Much of the concern originated from laboratory and animal evidence.",
          "Current human evidence is still limited and doesn't justify treating every emulsifier as inherently harmful.",
          "One emulsifier cannot tell you the nutritional quality of an entire food.",
          "Understand the ingredient, then look at the whole product.",
        ]}
      />
    </PageShell>
  );
}
