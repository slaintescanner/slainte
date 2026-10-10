import { createFileRoute, Link } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/ingredients-list-hero.jpg";
import quid from "@/assets/journal/ingredients-list-quid.jpg";
import tree from "@/assets/journal/ingredients-list-tree.jpg";
import noAdded from "@/assets/journal/ingredients-list-no-added-sugar.jpg";

const headline = "How to Read an Ingredients List in Ireland";
const title = `${headline} | Sláinte`;
const description =
  "Ingredient order, QUID percentages, bold allergens, may contain warnings, brackets, E numbers and no added sugar claims, explained for Irish shoppers.";
const path = "/learn/ingredients-list-ireland";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "How to Read an Ingredients List", to: path },
];

const breakdown = [
  ["Oats", 30, "bg-risk-free"],
  ["Nuts", 25, "bg-risk-low"],
  ["Fruit", 20, "bg-risk-moderate"],
  ["Seeds", 15, "bg-risk-high"],
  ["Other", 10, "bg-accent-foreground"],
] as const;

const allergens = [
  "Cereals containing gluten", "Crustaceans", "Eggs", "Fish", "Peanuts", "Soybeans", "Milk",
  "Nuts", "Celery", "Mustard", "Sesame", "Sulphur dioxide and sulphites", "Lupin", "Molluscs",
];

const eNumbers = [
  ["E300", "Ascorbic acid", "Antioxidant (vitamin C)", "bg-risk-free/10 text-risk-free"],
  ["E322", "Lecithins", "Emulsifier", "bg-risk-low/15 text-risk-low"],
  ["E440", "Pectins", "Gelling agent", "bg-risk-moderate/10 text-risk-moderate"],
  ["E950", "Acesulfame K", "Sweetener", "bg-risk-high/10 text-risk-high"],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "bg-risk-free"],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "bg-risk-moderate"],
  ["Processing and quality", SCORE_WEIGHTS.quality, "bg-accent-foreground"],
] as const;

const faqs = [
  { q: "Are ingredients listed in order of quantity?", a: "Ingredients on prepacked foods are generally listed in descending order of weight as recorded when they are used in manufacture, subject to specific rules and exceptions." },
  { q: "Does the first ingredient make up most of the product?", a: "Not necessarily. It is generally the individual ingredient present in the greatest amount, but it doesn't have to represent more than 50% of the entire product." },
  { q: "Why are some ingredients in bold?", a: "For prepacked food, mandatory allergens used as ingredients must be emphasised so they can be clearly distinguished from the rest of the ingredients list. Bold type is one common method." },
  { q: "Why do some ingredients have percentages?", a: "Certain ingredients must have their quantity declared when, for example, they appear in the food's name or are emphasised through words, images or graphics. This is known as QUID." },
  { q: "Is a long ingredients list bad?", a: "Not automatically. The number of ingredients alone doesn't establish the nutritional quality of a food. What the ingredients are and the food's wider nutritional profile provide more useful information." },
  { q: "What does an E number mean?", a: "An E number identifies a food additive authorised for specified uses under European food-additive rules. The number itself isn't a health or danger rating." },
  { q: "Should I compare food per serving or per 100g?", a: "The per-100g or per-100ml declaration provides a consistent basis for comparing products. Portion information can then help you consider how much you actually consume." },
];

export const Route = createFileRoute("/learn/ingredients-list-ireland")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path: "/learn/ingredients-list-ireland", reviewed: "2026-09-26" }),
      faqJsonLd(faqs),
    ],
  }),
  component: IngredientsListPage,
});

function Pull({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-border bg-background px-5 py-4 text-base leading-relaxed text-muted-foreground">
      {children}
    </p>
  );
}

function IngredientsListPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="A nutrition table full of numbers. An ingredients list full of words."
        intro={
          <>
            <p>
              Pick up almost any packaged food and turn it around. Most of us know the ingredients
              list is important. The harder part is knowing what it actually tells you.
            </p>
            <p>
              Why is one ingredient first? Why are some percentages shown? Why are certain words in
              bold? What's the difference between E300 and ascorbic acid? And does a long
              ingredient list automatically mean a product is unhealthy? Here's how to read an
              ingredients list properly.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustrated food packet turned to its back with the ingredients list enlarged and tags for order, percentages, allergens and additives"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="Rule one: ingredients are generally listed from most to least">
        <p>
          This is probably the most useful thing to know. For prepacked foods containing multiple
          ingredients, ingredients are generally listed in{" "}
          <strong>descending order of weight as recorded when the food is made</strong>.
        </p>
        <Pull>The ingredient used in the greatest amount appears first.</Pull>
        <p>
          So in "oats, sugar, vegetable oil, cocoa powder, salt", oats were used in a greater amount
          than sugar, sugar in a greater amount than vegetable oil, and so on, subject to the
          detailed labelling rules. The first few ingredients often tell you a lot about what a
          product is primarily made from.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-3xl">
          <ol className="space-y-3">
            {["Oats", "Sugar", "Vegetable oil", "Cocoa powder", "Salt"].map((item, index) => (
              <li
                key={item}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card px-5 py-3"
                style={{ marginLeft: `${index * 1.25}rem` }}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm font-extrabold text-accent-foreground">
                  {index + 1}
                </span>
                <span className="text-lg font-extrabold text-primary">{item}</span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">
            Generally most → least by weight
          </p>
        </Reveal>
      </Section>

      <Prose title="Start with the first five ingredients" tone="card">
        <p>
          This isn't a legal rule. It's just a useful shopping habit. Because ingredients are
          generally ordered by weight, the beginning of the list quickly shows you the main
          structure of the food.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] border-2 border-risk-free/50 bg-background p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-risk-free">Product A</p>
            <p className="mt-3 text-lg font-extrabold text-primary">Oats, almonds, raisins, sunflower seeds, honey…</p>
          </div>
          <div className="rounded-[2rem] border-2 border-risk-moderate/50 bg-background p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-risk-moderate">Product B</p>
            <p className="mt-3 text-lg font-extrabold text-primary">Sugar, glucose syrup, wheat flour, vegetable oil, cocoa…</p>
          </div>
          <p className="text-center text-base text-muted-foreground sm:col-span-2">
            You don't need to make a health judgement yet. You've already learned what the two
            products are largely made from, which is more useful than counting ingredients.
          </p>
        </Reveal>
      </Section>

      <Prose title="Does the first ingredient make up more than 50%?">
        <p>
          Not necessarily. This is a common misunderstanding. Being first only tells you that an
          ingredient is present in a greater amount than each ingredient listed after it. Imagine a
          product made of 30% oats, 25% nuts, 20% fruit, 15% seeds and 10% other ingredients. Oats
          would appear first, but still wouldn't make up half the food.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="flex h-14 overflow-hidden rounded-2xl">
            {breakdown.map(([name, pct, color]) => (
              <div key={name} className={`${color} flex items-center justify-center text-sm font-extrabold text-background`} style={{ width: `${pct}%` }}>
                {pct}%
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-bold text-muted-foreground">
            {breakdown.map(([name, , color]) => (
              <span key={name} className="inline-flex items-center gap-2">
                <span className={`h-3 w-3 rounded-full ${color}`} /> {name}
              </span>
            ))}
          </div>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">
            First ingredient does not mean the majority of the product, unless a percentage confirms it.
          </p>
        </Reveal>
      </Section>

      <Prose title="Why do some ingredients have percentages beside them?">
        <p>
          You might see strawberries (12%), chicken (35%) or butter (8%). Those percentages aren't
          randomly added. Under food labelling rules, the amount of certain ingredients must be
          declared in specific circumstances. This is known as <strong>QUID</strong>, or
          Quantitative Ingredient Declaration. A percentage is generally required where an
          ingredient is:
        </p>
        <ul>
          <li>Included in the name of the food</li>
          <li>Usually associated with the name</li>
          <li>Emphasised using words, pictures or graphics</li>
          <li>Important for distinguishing that food from similar products</li>
        </ul>
        <p>
          So for a ham and mushroom pizza, the quantities of ham and mushroom may need to be
          declared. That lets you see whether the ingredient promoted on the front actually makes up
          a meaningful amount of the product.
        </p>
      </Prose>

      <ArticleImage
        src={quid}
        alt="Illustrated strawberry yoghurt pot with strawberries on the front and Strawberries (12%) highlighted on the back"
        caption="The front shows strawberries. The back tells you how much."
        ratio="aspect-[16/10]"
      />

      <Prose title="Bold ingredients usually have an important meaning" tone="card">
        <p>
          On many labels you'll see certain ingredients in bold, capital letters or otherwise
          emphasised. This is usually allergen information. There are <strong>14 allergens</strong>{" "}
          covered by mandatory EU allergen declaration rules, and for prepacked food, allergens used
          as ingredients must be clearly emphasised within the ingredients list.
        </p>
        <Label>
          Ingredients: <strong>WHEAT</strong> flour, sugar, <strong>MILK</strong> powder,{" "}
          <strong>EGGS</strong>, salt.
        </Label>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-4xl">
          <h2 className="text-center text-2xl font-extrabold text-primary sm:text-3xl">The 14 allergens</h2>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {allergens.map((a, i) => (
              <li
                key={a}
                className={`rounded-full px-4 py-2 text-sm font-bold ${["bg-risk-free/10 text-risk-free", "bg-risk-low/15 text-risk-low", "bg-risk-moderate/10 text-risk-moderate", "bg-risk-high/10 text-risk-high"][i % 4]}`}
              >
                {a}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Cereals include wheat, rye and barley. Nuts means certain tree nuts. Sulphites count above the specified threshold.
          </p>
        </Reveal>
      </Section>

      <Prose title='"May contain" means something different'>
        <p>
          There's an important distinction between "contains peanuts" and "may contain peanuts". If
          peanuts are deliberately used as an ingredient, they must be declared accordingly. "May
          contain" statements are precautionary warnings about a potential cross-contamination risk.
        </p>
      </Prose>

      <Section>
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] bg-risk-high/10 p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-risk-high">Ingredient</p>
            <p className="mt-3 text-lg text-primary">Sugar, <strong>PEANUTS</strong>, cocoa butter…</p>
          </div>
          <div className="rounded-[2rem] bg-risk-moderate/10 p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-risk-moderate">Cross-contact warning</p>
            <p className="mt-3 text-lg text-primary">May contain peanuts.</p>
          </div>
          <p className="text-center text-sm leading-relaxed text-muted-foreground sm:col-span-2">
            For someone with a food allergy, this can be extremely important. People with diagnosed
            allergies should rely on the current packaging and appropriate medical guidance rather
            than assuming any product database is always up to date.
          </p>
        </Reveal>
      </Section>

      <Prose title="What are the brackets for?" tone="surface">
        <p>
          Sometimes an ingredient is itself made from several ingredients. In "milk chocolate
          (sugar, cocoa butter, milk powder, cocoa mass, emulsifier: lecithins)", the chocolate is
          one ingredient of the main product, and the brackets explain what that chocolate contains.
        </p>
        <p>
          You'll often see this with chocolate, sauces, fillings, bread components, seasoning mixes
          and coatings. It's why an ingredients list can look much longer than expected: it may be
          showing you the ingredients inside other compound ingredients.
        </p>
      </Prose>

      <ArticleImage
        src={tree}
        alt="Ingredient tree from a protein bar to its chocolate coating, then to sugar, cocoa butter, milk powder and lecithins"
        caption="One ingredient, opened up."
        ratio="aspect-[16/10]"
      />

      <Prose title="What do E numbers mean?">
        <p>
          If you see E300, E322, E440 or E950, you are looking at identifiers for authorised food
          additives. They aren't danger scores. The useful question isn't "does it have an E
          number?" It's <strong>what additive is this, and why is it being used?</strong>
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {eNumbers.map(([code, name, fn, tone]) => (
            <article key={code} className="rounded-[2rem] border border-border bg-background p-6">
              <span className={`inline-flex rounded-full px-4 py-1.5 text-sm font-extrabold ${tone}`}>{code}</span>
              <h3 className="mt-4 text-xl font-extrabold text-primary">{name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{fn}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Prose title="Additives should tell you their function too">
        <p>
          On an ingredients list you might see "preservative: sodium nitrite", "sweetener:
          sucralose" or "emulsifier: lecithins". The first word tells you the technological{" "}
          <strong>function</strong> of that additive in the food. So "emulsifier: lecithins" reads
          as: lecithins are being used here as an emulsifier. That gives you far more information
          than an unfamiliar name in isolation.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <p className="rounded-2xl bg-risk-low/15 px-5 py-4 text-center font-extrabold text-primary">Function: Emulsifier</p>
          <p className="rounded-2xl bg-risk-free/10 px-5 py-4 text-center font-extrabold text-primary">Ingredient: Lecithins</p>
        </div>
      </Prose>

      <Prose title={`Don't use the "can't pronounce it" rule`} tone="surface">
        <p>
          "If you can't pronounce an ingredient, don't eat it" sounds simple. It just isn't a
          reliable way to evaluate food. <strong>Ascorbic acid</strong> sounds more complicated than
          vitamin C. <strong>Sodium bicarbonate</strong> sounds more complicated than baking soda.
          And a familiar-sounding ingredient isn't automatically beneficial either: sugar is very
          easy to pronounce.
        </p>
        <Pull>Identify unfamiliar ingredients rather than fearing unfamiliar words.</Pull>
      </Prose>

      <Prose title="A short ingredient list isn't automatically healthier">
        <p>
          Sometimes a short list can indicate a simpler product, but ingredient count isn't a
          nutritional score. Oats, almonds, walnuts, seeds, raisins, cocoa, cinnamon, milk, yoghurt
          and fruit is a long list of perfectly recognisable foods. Sugar, butter and flour is a very
          short one. Neither can be fully evaluated by counting lines.
        </p>
      </Prose>

      <Prose title="Where is the sugar hiding?" tone="card">
        <p>
          The nutrition table tells you the total amount of sugars. The ingredients list helps
          explain <strong>where they come from</strong>: sugar, glucose syrup, honey, fruit juice
          concentrate, malt extract and similar.
        </p>
        <p>
          The table's "of which sugars" includes all sugars present, including naturally occurring
          ones. That's why plain milk contains sugars even when no table sugar has been added. So
          don't try to determine total sugar from the ingredients list alone. Use both parts of the
          label.
        </p>
      </Prose>

      <Prose title='What does "no added sugar" mean?'>
        <p>
          This is a regulated claim. A food cannot claim <strong>no added sugars</strong> if added
          mono- or disaccharides, or another food used for its sweetening properties, has been
          added. If sugars naturally occur in the food, the label should also state{" "}
          <strong>"contains naturally occurring sugars"</strong>. So a food saying no added sugar
          can still show sugars in the nutrition table, and the two aren't contradictory.
        </p>
      </Prose>

      <ArticleImage
        src={noAdded}
        alt="Illustrated cereal box reading No Added Sugar beside its nutrition table with the sugars row highlighted"
        caption="Naturally occurring sugars can still be present."
        ratio="aspect-[16/10]"
      />

      <Prose title="The nutrition table and ingredients list answer different questions" tone="surface">
        <p>
          Think of them as two halves of the same label. Neither replaces the other. A product can
          have ingredients you recognise and still contain a lot of sugar or saturated fat. Another
          can contain unfamiliar functional ingredients with a very different nutritional profile.
        </p>
        <p>
          <Link to="/learn/maltodextrin" className="font-bold text-primary underline">Maltodextrin</Link>{" "}
          is a useful example: it contributes carbohydrate without all of it counting under
          “of which sugars”. Read total carbohydrate alongside the ingredients list.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] bg-risk-free/10 p-6 text-center">
            <p className="text-3xl font-extrabold text-risk-free">How much</p>
            <p className="mt-2 text-sm font-bold text-muted-foreground">Nutrition table: energy, fat, saturated fat, sugar, protein, salt</p>
          </div>
          <div className="rounded-[2rem] bg-risk-moderate/10 p-6 text-center">
            <p className="text-3xl font-extrabold text-risk-moderate">What</p>
            <p className="mt-2 text-sm font-bold text-muted-foreground">Ingredients list: what the product is made from</p>
          </div>
          <p className="text-center text-lg font-extrabold text-accent-foreground sm:col-span-2">
            Together they explain the product.
          </p>
        </Reveal>
      </Section>

      <Prose title="Use the per 100 g column to compare products">
        <p>
          Most mandatory nutrition declarations give values per 100 g or 100 ml. If Bar A weighs
          45 g and Bar B weighs 60 g, comparing "per bar" is harder because the portions differ.
          Per 100 g puts both on the same basis, and you can then separately consider how much you
          actually plan to eat.
        </p>
        <Pull>Use per 100 g first. Portion second.</Pull>
      </Prose>

      <QuickSteps
        title="What should you actually look for first?"
        items={[
          { title: "Read the product name", body: "What is the food actually being sold as?" },
          { title: "Look at the first few ingredients", body: "What is it mainly made from?" },
          { title: "Notice any percentages", body: "How much of the promoted ingredient is actually present?" },
          { title: "Check allergens if relevant", body: "Look for emphasised ingredients and precautionary warnings." },
          { title: "Identify unfamiliar additives", body: "What are they and what are they doing?" },
          { title: "Compare the nutrition per 100 g", body: "Now you have both composition and nutritional context." },
        ]}
      />

      <Prose title="How Sláinte reads the label">
        <p>
          Sláinte brings together nutrition, ingredients, additives and processing information, and
          the context behind them. The score is a shortcut. The useful part is being able to see{" "}
          <strong>why</strong> the product received it.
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
            {scoreParts.map(([name, weight, color]) => (
              <article key={name} className="rounded-[2rem] border border-border bg-background p-6">
                <span className={`block h-2 w-10 rounded-full ${color}`} />
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-primary">{Math.round(weight * 100)}%</p>
                <h3 className="mt-1 text-lg font-extrabold text-primary">{name}</h3>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Try this next time you're shopping">
        <p>For the cereal aisle, see <Link to="/learn/how-to-choose-breakfast-cereal" className="font-bold text-primary underline">how to choose breakfast cereal</Link>: the ingredients explain the formulation, while the nutrition table shows the fibre, sugars and salt.</p>
        <p>
          Pick up two versions of the same product: two cereals, two yoghurts, two protein bars or
          two pasta sauces. Ignore the front for 20 seconds and turn them around. Read the first
          five ingredients, any ingredient percentages, the nutrition per 100 g and any additives
          you don't recognise. Then look at the branding again. You may see the product very
          differently.
        </p>
      </Prose>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "Ingredients are generally listed from greatest to smallest by weight.",
          "The first ingredient doesn't necessarily make up more than half the product.",
          "Percentages beside certain ingredients are often required under QUID rules.",
          "Highlighted ingredients can identify mandatory allergens.",
          '"May contain" is different from an ingredient declaration.',
          "E numbers identify authorised food additives, not danger levels.",
          "Don't judge food by whether you can pronounce every ingredient.",
          "A shorter ingredients list isn't automatically healthier.",
          "The ingredients list tells you what is inside. The nutrition table tells you how much. Use both.",
        ]}
      />
    </PageShell>
  );
}
