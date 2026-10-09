import { createFileRoute, Link } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/protein-bars-hero.jpg";
import panels from "@/assets/journal/protein-bars-panels.jpg";
import cutaway from "@/assets/journal/protein-bars-cutaway.jpg";
import contexts from "@/assets/journal/protein-bars-contexts.jpg";

const headline = "Are Protein Bars Actually Healthy? What the Label Tells You";
const title = `${headline} | Sláinte`;
const description =
  "What high protein, low sugar and high fibre claims mean under EU rules, why polyols appear in protein bars and how to compare two bars fairly per 100 g.";
const path = "/learn/protein-bars";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Are Protein Bars Actually Healthy?", to: path },
];

const claims = [
  { group: "Protein", tone: "bg-risk-free/10 text-risk-free", rows: [["Source of protein", "At least 12% of energy from protein"], ["High protein", "At least 20% of energy from protein"]] },
  { group: "Sugars", tone: "bg-risk-moderate/10 text-risk-moderate", rows: [["Low sugar", "No more than 5 g per 100 g (solids)"], ["Sugars-free", "No more than 0.5 g per 100 g or 100 ml"]] },
  { group: "Fibre", tone: "bg-risk-low/15 text-risk-low", rows: [["Source of fibre", "At least 3 g per 100 g or 1.5 g per 100 kcal"], ["High fibre", "At least 6 g per 100 g or 3 g per 100 kcal"]] },
] as const;

const bars = [
  { name: "Bar A", tone: "border-risk-free/50", items: ["20 g protein", "Low sugar", "High fibre", "Contains sweeteners", "Chocolate coating", "Several functional ingredients"] },
  { name: "Bar B", tone: "border-risk-moderate/50", items: ["12 g protein", "More sugar", "Shorter ingredient list", "Less fibre"] },
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "Protein, fibre, sugar, salt and saturated fat", "bg-risk-free"],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "The ingredients and recognised additives present", "bg-risk-moderate"],
  ["Processing and quality", SCORE_WEIGHTS.quality, "Processing signals and the completeness of the product information", "bg-accent-foreground"],
] as const;

const faqs = [
  { q: "Are protein bars healthy?", a: "There isn't a single answer for every protein bar. Their nutritional profiles and ingredients vary significantly, so individual products should be assessed rather than treating the entire category as healthy or unhealthy." },
  { q: "What does high protein mean in Ireland?", a: "Under EU nutrition-claim rules, a food may claim to be high in protein when at least 20% of its energy value is provided by protein." },
  { q: "Is 20g of protein in a bar good?", a: "It tells you the amount of protein supplied by that product, but it doesn't describe the rest of the product. Sugar, saturated fat, fibre, salt, ingredients and portion size can also be relevant." },
  { q: "Are low-sugar protein bars better?", a: "Low sugar is one characteristic, not a complete assessment. Look at what provides the sweetness and consider the rest of the nutritional profile." },
  { q: "Why do some protein bars contain maltitol?", a: "Maltitol is a polyol used to provide sweetness and other functional properties in foods. It is commonly found in reduced-sugar confectionery and protein products." },
  { q: "Why do protein bars contain so many ingredients?", a: "Protein bars are often formulated to combine protein, texture, sweetness, flavour, shelf stability and convenience in one product. Formulations vary considerably between brands." },
];

export const Route = createFileRoute("/learn/protein-bars")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path: "/learn/protein-bars", reviewed: "2026-09-25" }),
      faqJsonLd(faqs),
    ],
  }),
  component: ProteinBarsPage,
});

function Pull({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function ProteinBarsPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="20g protein. High protein. Low sugar. High fibre."
        intro={
          <>
            <p>
              Walk down almost any supermarket, gym or petrol station aisle in Ireland and you'll see
              protein bars covered in claims that make them look like an obvious healthy choice. But
              turn the packet around and things often become more complicated.
            </p>
            <p>
              Some protein bars have relatively simple ingredient lists. Others contain protein
              isolates, sweeteners, polyols, flavourings, emulsifiers, chocolate coatings and a long
              list of other ingredients. The useful answer isn't simply yes or no. It depends on{" "}
              <strong>what's in the bar, what you're comparing it with, and why you're eating it.</strong>
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustrated shelf of generic protein bars with claims, one flipped to show its nutrition table and ingredients"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title='What does "high protein" actually mean?'>
        <p>
          "High protein" isn't just a marketing phrase manufacturers can put on anything. Under EU
          rules that apply in Ireland, a food can only make a <strong>high protein</strong> claim
          when at least <strong>20% of its energy value comes from protein</strong>. A{" "}
          <strong>source of protein</strong> claim has a lower threshold of at least{" "}
          <strong>12%</strong>.
        </p>
        <p>
          That distinction matters. A bar containing 20 g of protein may sound impressive, but the
          number on the front isn't the whole nutritional profile. You still need to look at
          everything else.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold text-primary sm:text-4xl">
            The claims on the wrapper, decoded
          </h2>
          <div className="mt-9 grid gap-5 lg:grid-cols-3">
            {claims.map((c) => (
              <article key={c.group} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`inline-flex rounded-full px-4 py-1.5 text-sm font-extrabold ${c.tone}`}>
                  {c.group}
                </span>
                <dl className="mt-5 space-y-4">
                  {c.rows.map(([claim, rule]) => (
                    <div key={claim}>
                      <dt className="text-lg font-extrabold text-primary">{claim}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{rule}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Thresholds from the EU nutrition and health claims rules that apply in Ireland.
          </p>
        </Reveal>
      </Section>

      <Prose title="Start with the nutrition table" tone="card">
        <p>
          When comparing protein bars, don't begin with the branding. Turn them around. In Ireland
          and across the EU, the mandatory nutrition declaration on most prepacked foods is
          expressed <strong>per 100 g</strong>, which makes it much easier to compare two products of
          different sizes.
        </p>
        <p>
          Look at energy, fat, saturated fat, carbohydrate, sugars, protein and salt. Fibre can also
          be declared voluntarily and is particularly useful when comparing this type of product.
          The front of the pack might focus on one number. The nutrition table shows you the wider
          picture.
        </p>
      </Prose>

      <ArticleImage
        src={panels}
        alt="Two generic protein bar nutrition panels per 100 g with arrows to protein, sugars, saturated fat, fibre and salt"
        caption="Two illustrative bars, compared on the same per 100 g basis."
        ratio="aspect-[16/10]"
      />

      <Prose title="Protein is useful. It isn't the whole score.">
        <p>
          Protein is an essential nutrient. But adding protein to a food doesn't automatically make
          everything else about that food nutritionally favourable. Imagine two hypothetical bars.
        </p>
      </Prose>

      <Section>
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid items-stretch gap-4 sm:grid-cols-[1fr_auto_1fr]">
            {bars.map((bar, index) => (
              <div key={bar.name} className="contents">
                {index === 1 ? (
                  <span className="self-center text-center text-4xl font-extrabold text-accent-foreground">?</span>
                ) : null}
                <article className={`rounded-[2rem] border-2 bg-card p-6 ${bar.tone}`}>
                  <h3 className="text-2xl font-extrabold text-primary">{bar.name}</h3>
                  <ul className="mt-4 space-y-2 text-sm font-bold text-muted-foreground sm:text-base">
                    {bar.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-base leading-relaxed text-muted-foreground sm:text-lg">
            Which is better? There isn't enough information yet. It depends on the quantities,
            ingredients, portion size, your reason for eating it and what the bar is replacing.
          </p>
        </Reveal>
      </Section>

      <Prose title='What does "low sugar" mean?' tone="surface">
        <p>
          This is another regulated claim. For a solid food to describe itself as{" "}
          <strong>low in sugars</strong>, it must contain no more than <strong>5 g of sugars per 100 g</strong>.
          A <strong>sugars-free</strong> claim requires no more than <strong>0.5 g per 100 g or 100 ml</strong>.
        </p>
        <p>
          So if a protein bar legitimately says low sugar, that claim tells you something real about
          its sugar content. But there is another question worth asking.
        </p>
        <Pull>How did they make it sweet?</Pull>
      </Prose>

      <Prose title="If the sugar is low, what replaced it?">
        <p>
          Many low-sugar protein bars still need to taste sweet. Manufacturers can use ingredients
          such as maltitol, erythritol, sucralose, acesulfame K or other authorised sweetening
          ingredients. These don't all belong to the same category: maltitol and erythritol are{" "}
          <strong>polyols</strong>, while sucralose and acesulfame K are <strong>intense sweeteners</strong>.
        </p>
        <p>
          Foods containing more than 10% added polyols must carry the statement{" "}
          <strong>"Excessive consumption may produce laxative effects."</strong> So "low sugar"
          doesn't mean nothing has replaced the sugar. It means you should look at what has.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-4xl">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="rounded-full bg-surface px-5 py-2 text-lg font-extrabold text-primary">Less sugar</span>
            <span className="text-2xl font-bold text-accent-foreground" aria-hidden>↓</span>
            <span className="rounded-full bg-surface px-5 py-2 text-lg font-extrabold text-primary">What replaced it?</span>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="rounded-[2rem] bg-risk-moderate/10 p-6 text-center">
              <p className="text-2xl font-extrabold text-risk-moderate">Polyols</p>
              <p className="mt-2 text-sm font-bold text-muted-foreground">Maltitol · Sorbitol · Xylitol · Erythritol</p>
            </div>
            <div className="rounded-[2rem] bg-risk-high/10 p-6 text-center">
              <p className="text-2xl font-extrabold text-risk-high">Intense sweeteners</p>
              <p className="mt-2 text-sm font-bold text-muted-foreground">Sucralose · Acesulfame K · Aspartame</p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Prose title="What are polyols?">
        <p>
          Polyols are carbohydrates used as sweetening ingredients. Examples include maltitol,
          sorbitol, xylitol and erythritol. You'll often encounter them in protein bars, sugar-free
          sweets, chewing gum, reduced-sugar chocolate and other low-sugar products.
        </p>
        <p>
          They are not the same as intense sweeteners such as aspartame or sucralose, and different
          polyols have different characteristics. From a shopping perspective, the most useful thing
          is simply recognising the word <strong>polyols</strong> when it appears on a label and
          understanding why it may be there.
        </p>
      </Prose>

      <Prose title="What about fibre?" tone="surface">
        <p>
          Protein bars often advertise fibre too, and again there are defined thresholds. A solid
          food can claim to be a <strong>source of fibre</strong> with at least 3 g per 100 g or 1.5 g
          per 100 kcal. A <strong>high fibre</strong> claim requires at least 6 g per 100 g or 3 g per
          100 kcal.
        </p>
        <p>
          Some protein bars reach a high fibre content using fibres added specifically during
          formulation. The fibre number still tells you something useful but, as with protein, it
          shouldn't be used as a shortcut for judging the entire product.
        </p>
      </Prose>

      <Prose title="Read the first few ingredients">
        <p>
          Ingredients on prepacked foods are generally listed in{" "}
          <strong>descending order by weight at the time they are used to make the food</strong>.
          That makes the beginning of the list particularly useful.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] border border-border bg-background p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-risk-free">Starts with</p>
            <p className="mt-3 text-lg font-extrabold text-primary">Milk protein, peanuts, cocoa…</p>
          </div>
          <div className="rounded-[2rem] border border-border bg-background p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-risk-moderate">Starts with</p>
            <p className="mt-3 text-lg font-extrabold text-primary">Glucose syrup, sugar, milk chocolate…</p>
          </div>
          <p className="text-center text-base text-muted-foreground sm:col-span-2">
            Ingredients near the top aren't automatically bad. They are simply present in greater
            amounts. So rather than counting ingredients, ask: <strong className="text-primary">what is this bar mostly made from?</strong>
          </p>
        </Reveal>
      </Section>

      <Prose title="A long ingredient list doesn't automatically mean a bad product">
        <p>
          Counting ingredients is a poor shortcut. A product can have a long list because it contains
          nuts, seeds, oats, cocoa, dried fruit and several other ordinary foods. Another product
          might have fewer ingredients but a nutritional profile that doesn't suit what you're looking
          for. And a complicated name doesn't automatically make an ingredient harmful.
        </p>
        <Pull>Identify the ingredient. Understand its purpose. Look at the entire product.</Pull>
        <p>
          A low-sugar bar can still contain <Link to="/learn/maltodextrin" className="font-bold text-primary underline">maltodextrin</Link>,
          a starch-derived carbohydrate. The sugars line does not describe all carbohydrate,
          so check total carbohydrate and the portion too.
        </p>
      </Prose>

      <Prose title="What about the chocolate coating?" tone="surface">
        <p>
          A product might contain a substantial amount of protein while also including a
          chocolate-style coating, fats, sweetening ingredients or other additions designed to
          improve taste and texture. That doesn't erase the protein, and the protein doesn't erase
          everything else. Both can be true.
        </p>
        <p>
          That's why comparing the nutrition table per 100 g is useful: you can see the relationship
          between protein, sugars, saturated fat, fibre and energy rather than judging the food from
          one number printed on the front.
        </p>
      </Prose>

      <ArticleImage
        src={cutaway}
        alt="Cutaway of a generic chocolate-coated protein bar with callouts for protein, sugars, saturated fat, fibre and energy"
        caption="The centre and the coating both count."
        ratio="aspect-[16/10]"
      />

      <Prose title="Protein bar vs chocolate bar">
        <p>
          This comparison gets made constantly, but you have to compare actual products. A protein
          bar may provide more protein and fibre and potentially less sugar than a particular
          chocolate bar. It may also contain sweeteners, polyols or a more complex formulation.
          Chocolate bars vary substantially too.
        </p>
        <p>
          So "protein bar = healthy" and "protein bar = expensive chocolate bar" are both
          oversimplifications. The useful comparison is between <strong>specific products</strong>:
          look at the numbers, look at the ingredients, then look at what you actually want from the
          snack.
        </p>
      </Prose>

      <Prose title="When can a protein bar make sense?" tone="card">
        <p>If you're choosing a different protein snack, our <Link to="/learn/protein-yoghurt" className="font-bold text-primary underline">protein yoghurt guide</Link> explains how to compare the protein per pot with sugars, ingredients and the rest of the label.</p>
        <p>
          A protein bar is a packaged food designed around convenience, and for some people that
          convenience is the main benefit: something portable after training, during work, while
          travelling or when other food isn't practical. That doesn't mean you need protein bars,
          and it doesn't mean they're inherently unhealthy either.
        </p>
        <Pull>Does this particular product suit what I'm looking for?</Pull>
      </Prose>

      <ArticleImage
        src={contexts}
        alt="The same generic protein bar in a gym bag, on an office desk, on a car seat and in a backpack"
        caption="Convenience is part of the product too."
        ratio="aspect-[16/10]"
      />

      <Prose title="How Sláinte looks at protein bars">
        <p>
          Sláinte doesn't automatically give a product a high score because it contains lots of
          protein. The food methodology looks at the wider product, and sweeteners are also
          considered separately within the final scoring rules.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="flex h-5 overflow-hidden rounded-full">
            {scoreParts.map(([name, weight, , color]) => (
              <div key={name} className={color} style={{ width: `${weight * 100}%` }} />
            ))}
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {scoreParts.map(([name, weight, body, color]) => (
              <article key={name} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`block h-2 w-10 rounded-full ${color}`} />
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-primary">{Math.round(weight * 100)}%</p>
                <h3 className="mt-1 text-lg font-extrabold text-primary">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-lg font-extrabold text-accent-foreground">
            20 g protein is useful information. It just isn't the only information.
          </p>
        </Reveal>
      </Section>

      <QuickSteps
        title="Five things to check before buying a protein bar"
        items={[
          { title: "Protein", body: "How much protein is actually in the product?" },
          { title: "Sugar", body: "Check the amount per 100 g and per bar." },
          { title: "Fibre", body: "Does it contain a meaningful amount, and is fibre important to what you're looking for?" },
          { title: "Ingredients", body: "What is the product mainly made from?" },
          { title: "Sweeteners and polyols", body: "If it's very low in sugar but extremely sweet, check what's providing the sweetness." },
        ]}
      />

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          '"High protein" is a regulated nutrition claim.',
          "In the EU, at least 20% of a food's energy must come from protein to use the claim.",
          "More protein doesn't automatically mean a better overall food.",
          "Low sugar doesn't tell you what replaced the sugar.",
          "Polyols are common in reduced-sugar protein bars.",
          "A long ingredient list alone isn't a useful health test.",
          "Compare products per 100 g as well as per bar.",
          "Look at protein, fibre, sugar, saturated fat, salt and ingredients together.",
          "Sláinte assesses the whole product rather than one front-of-pack claim.",
        ]}
      />
    </PageShell>
  );
}
