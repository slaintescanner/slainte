import { createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import labelGuide from "@/assets/journal/e-numbers-label-guide.jpg";
import additiveFunctions from "@/assets/journal/e-number-functions.jpg";
import familiarNumbers from "@/assets/journal/e-numbers-familiar.jpg";
import labelComparison from "@/assets/journal/e-numbers-label-comparison.jpg";

const title = "What Are E Numbers? A Simple Guide for Irish Shoppers | Sláinte";
const description =
  "A clear Irish guide to E numbers: what they mean, why additives are used, how EU authorisation works, special label warnings and how to read them in context.";
const path = "/learn/e-numbers-ireland";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "What Are E Numbers?", to: path },
];

const functions = [
  ["Preservatives", "Help protect food against deterioration caused by microorganisms."],
  ["Antioxidants", "Help prevent oxidation that can cause food to deteriorate."],
  ["Emulsifiers", "Help ingredients such as oil and water remain mixed."],
  ["Sweeteners", "Provide sweetness instead of, or alongside, sugars."],
  ["Colours", "Add or restore colour."],
  ["Thickeners", "Increase the thickness of a food."],
  ["Stabilisers", "Help maintain the physical characteristics of a food."],
  ["Raising agents", "Release gas to increase the volume of doughs and batters."],
] as const;

const familiar = [
  ["E100", "Curcumin", "Yellow pigment associated with turmeric", "Colour"],
  ["E160d", "Lycopene", "Red pigment naturally present in tomatoes", "Colour"],
  ["E300", "Ascorbic acid", "Vitamin C", "Antioxidant"],
  ["E322", "Lecithins", "Found naturally in egg yolks and soya beans", "Emulsifier"],
  ["E440", "Pectin", "Occurs naturally in fruit", "Gelling agent"],
] as const;

const discussed = [
  ["E950", "Acesulfame K", "Sweetener", "Some sugar-free drinks, protein products and reduced-sugar foods"],
  ["E951", "Aspartame", "Sweetener", "Various sugar-free and reduced-sugar foods and drinks"],
  ["E250", "Sodium nitrite", "Preservative", "Certain cured meat products under regulated conditions"],
  ["E621", "Monosodium glutamate", "Flavour enhancer", "Savoury foods; glutamate also occurs naturally in tomatoes and some cheeses"],
  ["E415", "Xanthan gum", "Thickener and stabiliser", "Sauces, dressings and some gluten-free foods"],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "Sugar, salt, saturated fat, fibre and protein", "bg-risk-free"],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "Ingredients and recognised additives in the product", "bg-risk-moderate"],
  ["Processing and quality", SCORE_WEIGHTS.quality, "Processing signals and the completeness of the product information", "bg-accent-foreground"],
] as const;

const reminders = [
  "An E number is an identifier, not a danger rating.",
  "Approved additives have specific functions in food.",
  "Different additives should be considered individually.",
  "Some familiar substances, including vitamin C, have E numbers.",
  "An additive is only one part of the product. Nutrition and the rest of the ingredients still matter.",
];

const faqs = [
  {
    q: "What does the E in E number stand for?",
    a: "The E refers to Europe. E numbers identify food additives authorised for use under the European food-additive system.",
  },
  {
    q: "Does an E number mean an ingredient is artificial?",
    a: "No. Some additives identified by E numbers occur naturally. Examples include ascorbic acid (E300), pectin (E440) and lycopene (E160d).",
  },
  {
    q: "Are E numbers safe in Ireland?",
    a: "Food additives must be authorised for use under EU legislation and can only be used under specified conditions. Their safety is assessed before authorisation, and additives can be re-evaluated as scientific evidence develops.",
  },
  {
    q: "Is E300 bad for you?",
    a: "E300 is ascorbic acid, better known as vitamin C. It is commonly used as an antioxidant in food.",
  },
  {
    q: "What is E950?",
    a: "E950 is acesulfame K, an intense sweetener commonly found in some sugar-free drinks and reduced-sugar products.",
  },
  {
    q: "What is E951?",
    a: "E951 is aspartame, an intense sweetener used in various reduced-sugar and sugar-free foods and drinks.",
  },
  {
    q: "What is E250?",
    a: "E250 is sodium nitrite, a preservative permitted for certain food uses including cured meat products under specified conditions.",
  },
  {
    q: "Should I avoid foods containing E numbers?",
    a: "The presence of an E number alone does not tell you the nutritional quality of a food. Look at the individual additive, overall ingredient list, nutrition information and the role the food plays in your diet.",
  },
];

export const Route = createFileRoute("/learn/e-numbers-ireland")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({
        headline: "What Are E Numbers? A Simple Guide for Irish Shoppers",
        description,
        path: "/learn/e-numbers-ireland", reviewed: "2026-09-23",
      }),
      faqJsonLd(faqs),
    ],
  }),
  component: ENumbersIrelandPage,
});

function ENumbersIrelandPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1="What Are E Numbers? A Simple Guide for Irish Shoppers"
        lead="E100. E300. E322. E950. They are identifiers, not warning symbols."
        intro={
          <>
            <p>
              Turn over almost any packaged food and there is a good chance you will find an E
              number somewhere in the ingredients. They can look intimidating, especially when
              they are surrounded by names you have never heard of.
            </p>
            <p>
              But an E number does not automatically mean an ingredient is artificial, harmful or
              something you should avoid. Vitamin C has one. So does a pigment found in turmeric.
              The useful questions are what the number identifies, why it is there and what it
              means in the context of the whole product.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={labelGuide}
        alt="Illustrated ingredient label highlighting E100, E300, E322 and E950 beside turmeric, an orange, chocolate and a zero-sugar drink"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="What is an E number?">
        <p>
          An E number is an identification number given to a food additive authorised for use in
          the European Union. The E stands for Europe.
        </p>
        <p>
          Instead of manufacturers repeatedly printing complicated chemical names, an approved
          additive can be identified using its E number. For example, E300 is ascorbic acid, which
          is vitamin C.
        </p>
        <p><strong>An E number is not a warning symbol. It is an identifier.</strong></p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-accent-foreground/80">
            One substance, three familiar names
          </p>
          <div className="mt-7 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {[
              ["E300", "European identifier"],
              ["Ascorbic acid", "Specific name"],
              ["Vitamin C", "Familiar name"],
              ["Orange", "Familiar source"],
            ].map(([name, note], index) => (
              <div key={name} className="contents">
                {index > 0 ? <span className="hidden text-2xl font-bold text-accent-foreground sm:block">→</span> : null}
                <div className="rounded-[1.5rem] border border-border bg-card px-4 py-5">
                  <p className="text-xl font-extrabold text-primary">{name}</p>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">{note}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Why are additives put in food?" tone="card">
        <p>
          Food additives have many different jobs. Some help food last longer, stop ingredients
          separating or maintain texture. Others provide sweetness, colour or acidity.
        </p>
        <p>
          Simply saying a product contains additives does not tell you very much. The more useful
          questions are which additives are present, why they are there and what they mean in the
          context of the whole product.
        </p>
      </Prose>

      <ArticleImage
        src={additiveFunctions}
        alt="Eight illustrated additive functions: preservative, antioxidant, emulsifier, sweetener, colour, thickener, stabiliser and raising agent"
        caption="The function tells you why an additive is in the recipe."
        ratio="aspect-[16/10]"
      />

      <Section>
        <Reveal className="mx-auto max-w-5xl">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {functions.map(([name, body], index) => (
              <article key={name} className="border-t-2 border-accent-foreground/50 pt-5">
                <p className="text-xs font-extrabold tabular-nums text-accent-foreground/70">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-lg font-extrabold text-primary">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Are E numbers allowed in food in Ireland?" tone="surface">
        <p>
          Yes, but manufacturers cannot simply invent an additive and put it into food. Ireland
          follows EU food-additive legislation. An additive must be included on the EU authorised
          list and can only be used under the conditions specified for it.
        </p>
        <p>
          Those conditions can include the types of food in which it can be used and maximum
          permitted levels. When you see an E number on an Irish label, you are looking at an
          additive operating within that regulatory system.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-5xl">
          <div className="grid items-stretch gap-4 sm:grid-cols-3">
            {[
              ["01", "Safety assessment", "The evidence, dietary exposure and potential health effects are reviewed."],
              ["02", "Conditions and limits", "Permitted foods and maximum levels can be set for the additive."],
              ["03", "Authorised use", "The additive may then appear on an Irish food label by name or E number."],
            ].map(([number, name, body]) => (
              <article key={number} className="rounded-[1.5rem] border border-border bg-background p-6">
                <p className="text-sm font-extrabold text-accent-foreground">{number}</p>
                <h3 className="mt-3 text-xl font-extrabold text-primary">{name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-muted-foreground">
            An Acceptable Daily Intake, where one is established, is an amount that can be consumed
            daily over a lifetime without appreciable health risk based on the available evidence.
          </p>
        </Reveal>
      </Section>

      <Prose title="Are E numbers safe?">
        <p>
          Food additives authorised in the EU undergo safety assessment. Assessments consider
          evidence relating to the additive, dietary exposure and potential health effects. For
          some additives, an Acceptable Daily Intake is established.
        </p>
        <p>
          This does not mean every additive is identical, that evidence can never change or that
          anyone needs to consume as much as possible. It means asking whether something has an E
          number is not enough to decide whether it should concern you. You need to know which
          substance you are looking at.
        </p>
      </Prose>

      <ArticleImage
        src={familiarNumbers}
        alt="Five illustrated cards showing E100 curcumin, E160d lycopene, E300 vitamin C, E322 lecithins and E440 pectin with familiar foods"
        caption="An unfamiliar identifier can belong to a very familiar substance."
        ratio="aspect-[16/10]"
      />

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold text-primary sm:text-4xl">Some E numbers might surprise you</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {familiar.map(([code, name, source, job]) => (
              <article key={code} className="rounded-[1.5rem] border border-border bg-card p-5">
                <p className="text-3xl font-extrabold text-accent-foreground">{code}</p>
                <h3 className="mt-2 text-lg font-extrabold text-primary">{name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{source}</p>
                <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.12em] text-primary">{job}</p>
              </article>
            ))}
          </div>
          <p className="mt-7 text-center text-base font-bold text-primary">“E number equals artificial chemical” does not work as a rule.</p>
        </Reveal>
      </Section>

      <Prose title="What about the E numbers people actually worry about?" tone="card">
        <p>
          Not every additive should be discussed as though it were vitamin C. Some additives have
          specific usage limits or additional labelling requirements. Others continue to be
          studied and periodically re-evaluated as evidence develops.
        </p>
        <p>That is why it makes more sense to consider additives individually.</p>
      </Prose>

      <Section>
        <Reveal className="mx-auto max-w-5xl">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {discussed.map(([code, name, job, found]) => (
              <article key={code} className="flex flex-col border-t-4 border-risk-moderate/70 bg-card p-5">
                <p className="text-3xl font-extrabold text-primary">{code}</p>
                <h3 className="mt-2 text-lg font-extrabold text-primary">{name}</h3>
                <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.12em] text-accent-foreground">{job}</p>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{found}</p>
              </article>
            ))}
          </div>
          <p className="mt-7 text-center text-sm leading-relaxed text-muted-foreground sm:text-base">
            These additives do completely different things. Grouping them together simply because
            their names begin with E does not tell you much about the food.
          </p>
        </Reveal>
      </Section>

      <Prose title="How do E numbers appear on Irish food labels?" tone="surface">
        <p>
          Food additives used as ingredients generally appear in the ingredients list with their
          function, followed by either their specific name or E number. You might see
          <strong> preservative: sodium nitrite</strong> or <strong>preservative: E250</strong>.
          Similarly, a label may say <strong>antioxidant: ascorbic acid</strong> or
          <strong> antioxidant: E300</strong>.
        </p>
        <p>The first part tells you what the additive does. The second tells you what it is.</p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-4xl">
          <div className="rounded-[1.5rem] border border-border bg-background p-6 sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">Ingredients</p>
            <p className="mt-4 text-lg font-bold leading-relaxed text-primary sm:text-2xl">
              Pork, salt, <span className="rounded-md bg-risk-low/20 px-2 py-1 text-risk-low">preservative</span>:
              {" "}<span className="rounded-md bg-accent/25 px-2 py-1 text-accent-foreground">E250</span>, spices
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <p className="border-l-2 border-risk-low pl-4 text-sm text-muted-foreground"><strong className="text-primary">Preservative</strong><br />The function: what it does</p>
              <p className="border-l-2 border-accent-foreground pl-4 text-sm text-muted-foreground"><strong className="text-primary">E250</strong><br />The identity: what it is</p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Prose title="Are there E numbers with special warnings?">
        <p>
          Yes. Certain additives have additional labelling requirements. Foods containing certain
          colours, including E102, E104, E110, E122, E124 and E129, generally require an additional
          warning relating to possible effects on activity and attention in children.
        </p>
        <p>
          Products containing aspartame also require specific information concerning phenylalanine.
          Different additives can therefore have different conditions of use and labelling requirements.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <article className="rounded-[1.5rem] border border-risk-moderate/50 bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-risk-moderate">Example label wording</p>
              <p className="mt-4 text-lg font-extrabold text-primary">Colour: E102</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">May have an adverse effect on activity and attention in children.</p>
            </article>
            <article className="rounded-[1.5rem] border border-risk-low/50 bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-risk-low">Example label wording</p>
              <p className="mt-4 text-lg font-extrabold text-primary">Sweetener: aspartame</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Contains a source of phenylalanine.</p>
            </article>
          </div>
          <p className="mt-5 text-center text-xs text-muted-foreground">Examples of additional label information, not universal warnings for every E number.</p>
        </Reveal>
      </Section>

      <Prose title="Does ‘no E numbers’ mean healthier?" tone="card">
        <p>
          Not necessarily. Imagine two drinks. Drink A contains water, sugar and flavouring but has
          a relatively high amount of sugar. Drink B contains considerably less sugar but uses an
          authorised sweetener identified by an E number.
        </p>
        <p>
          You cannot decide which is healthier from the E numbers alone. You would need to consider
          the nutritional profile, ingredients, quantity consumed and what you are comparing it with.
          A short ingredient list does not automatically make a product nutritious, and an additive
          does not automatically make it unhealthy.
        </p>
      </Prose>

      <Section>
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
            <article className="rounded-[1.5rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">Drink A</p>
              <p className="mt-4 text-xl font-extrabold text-primary">More sugar</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Water, sugar and flavouring. No E number decides the whole picture.</p>
            </article>
            <span className="flex items-center justify-center text-5xl font-extrabold text-accent-foreground">?</span>
            <article className="rounded-[1.5rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-muted-foreground">Drink B</p>
              <p className="mt-4 text-xl font-extrabold text-primary">Less sugar, sweetener used</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">An authorised E number is one fact among several, not an automatic verdict.</p>
            </article>
          </div>
        </Reveal>
      </Section>

      <Prose title="What about ‘clean label’ products?" tone="surface">
        <p>
          Food marketing increasingly uses phrases such as no artificial ingredients, no
          preservatives, 100% natural and no E numbers. Those statements can provide information,
          but they should not replace reading the rest of the label.
        </p>
        <p>
          Removing an additive does not automatically improve sugar, salt, saturated fat, fibre or
          protein. Using the full name of an additive instead of its E number does not change the
          substance either. Ascorbic acid and E300 are the same additive.
        </p>
      </Prose>

      <ArticleImage
        src={labelComparison}
        alt="Illustration comparing natural, no E numbers and no preservatives claims on the front of a packet with its nutrition and ingredients panels on the back"
        caption="Front-of-pack claims describe selected features. The back tells the fuller story."
        ratio="aspect-[16/10]"
      />

      <Section tone="card">
        <Reveal className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-accent-foreground/80">The Sláinte method</p>
            <h2 className="mt-3 text-3xl font-extrabold text-primary sm:text-4xl">Additives are considered in context</h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Sláinte does not automatically penalise a product because it contains an E number.
              The individual additive is considered as part of the wider product.
            </p>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {scoreParts.map(([name, value, body, fill]) => (
              <article key={name} className="rounded-[1.5rem] border border-border bg-background p-6">
                <p className="text-4xl font-extrabold tabular-nums text-primary">{Math.round(value * 100)}%</p>
                <h3 className="mt-2 text-xl font-extrabold text-primary">{name}</h3>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div className={`h-full rounded-full ${fill}`} style={{ width: `${value * 100}%` }} />
                </div>
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-7 max-w-3xl text-center text-sm leading-relaxed text-muted-foreground sm:text-base">
            Two products containing additives can receive very different scores. The aim is not to
            say E numbers are bad. It is to explain what is in the product and what it means.
          </p>
        </Reveal>
      </Section>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <h2 className="text-center text-3xl font-extrabold text-primary sm:text-4xl">Five things to remember</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {reminders.map((item, index) => (
              <li key={item} className={`flex gap-4 rounded-[1.5rem] border border-border bg-card p-5 ${index === reminders.length - 1 ? "sm:col-span-2" : ""}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm font-extrabold text-accent-foreground">{index + 1}</span>
                <p className="pt-1 text-base font-bold leading-snug text-primary">{item}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </Section>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "E numbers identify food additives authorised for use in Europe.",
          "An E number is not a danger rating.",
          "E300 is vitamin C, E100 is curcumin and E440 is pectin.",
          "Different additives perform very different jobs.",
          "Some additives have specific limits and additional labelling requirements.",
          "‘No E numbers’ does not automatically mean healthier.",
          "Sláinte considers additives alongside nutrition, ingredients and processing.",
        ]}
      />
    </PageShell>
  );
}