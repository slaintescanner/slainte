import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/high-protein-hero.jpg";
import yoghurts from "@/assets/journal/high-protein-yoghurts.jpg";
import frontBack from "@/assets/journal/high-protein-front-back.jpg";

const headline = "High Protein Doesn't Always Mean Healthy";
const title = `${headline} | Sláinte`;
const description =
  "What high protein and source of protein claims legally mean in Ireland, and the sugar, fibre, salt, ingredient and serving checks that should come next.";
const path = "/learn/high-protein";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "High Protein Doesn't Always Mean Healthy", to: path },
];

const labelRows = [
  ["Protein", "How much are you actually getting?", "bg-risk-free/10 text-risk-free"],
  ["Sugars", "How much sugar does the product contain?", "bg-risk-high/10 text-risk-high"],
  ["Saturated fat", "Particularly useful when comparing similar dairy products, snacks or desserts.", "bg-risk-moderate/10 text-risk-moderate"],
  ["Salt", "Two savoury high-protein products can differ considerably.", "bg-risk-low/15 text-risk-low"],
  ["Fibre", "Especially relevant for cereals, bars and snacks where fibre may be expected.", "bg-risk-free/10 text-risk-free"],
  ["Energy", "Protein-containing foods can still vary substantially in overall energy.", "bg-accent/20 text-accent-foreground"],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "bg-risk-free", "Protein, fibre, sugar, salt and saturated fat. Protein is one positive input among several."],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "bg-risk-moderate", "The ingredients and recognised additives present."],
  ["Processing and quality", SCORE_WEIGHTS.quality, "bg-accent-foreground", "Processing signals and how complete the product information is."],
] as const;

const faqs = [
  { q: "What does \"high protein\" mean in Ireland?", a: "Under EU nutrition-claim rules, a food can make a high-protein claim when at least 20% of its energy value is provided by protein." },
  { q: "What does \"source of protein\" mean?", a: "At least 12% of the food's energy value must come from protein for this claim to be used." },
  { q: "Does high protein mean healthy?", a: "No single nutrition claim provides a complete assessment of a food. High protein tells you something specific about protein contribution, while sugar, saturated fat, salt, fibre, ingredients and other characteristics still need to be considered separately." },
  { q: "Is more protein always better?", a: "Not necessarily. The amount of protein appropriate for someone depends on their individual needs and overall diet. When comparing products, more grams of protein alone doesn't establish that one product is nutritionally better overall." },
  { q: "Are high-protein yoghurts healthy?", a: "Different products have different nutritional profiles and formulations. Compare protein alongside sugar, saturated fat, ingredients and portion size rather than judging every high-protein yoghurt as one category." },
  { q: "Are protein bars healthy?", a: "Protein bars vary substantially. Some provide significant protein and fibre, while formulations may also contain sweeteners, polyols, saturated fat or other ingredients. Compare the specific products." },
  { q: "Does a bigger serving make a product legally high protein?", a: "No. The claim depends on the proportion of energy that comes from protein, not on making the serving larger. A bigger portion can provide more grams of protein without changing whether the product meets the 20% energy threshold." },
];

export const Route = createFileRoute("/learn/high-protein")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path: "/learn/high-protein", reviewed: "2026-10-05" }),
      faqJsonLd(faqs),
    ],
  }),
  component: HighProteinPage,
});

function Pull({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

const inlineLink = "font-bold text-primary underline underline-offset-4 hover:text-accent-foreground";

function HighProteinPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="HIGH PROTEIN is everywhere."
        intro={
          <>
            <p>
              Walk through a supermarket today and you'll see it on yoghurt, milk, cereal, granola,
              protein bars, puddings and drinks. Even products that traditionally had very little to
              do with sports nutrition are now being sold around one number: protein.
            </p>
            <p>
              Protein matters. But high protein is a nutritional characteristic. It isn't a complete
              health score. Here's what the claim actually means and what else you should look at
              before choosing between two products.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustrated supermarket shelf of yoghurts, cereal, a protein drink and snack bars with large front banners, and a magnifying glass over a nutrition table"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title={'"High protein" actually has a legal meaning'}>
        <p>
          This isn't just marketing language. Under EU nutrition-claim rules that apply in Ireland,
          a food can claim to be a <strong>source of protein</strong> when at least 12% of its energy
          value comes from protein, and <strong>high in protein</strong> when at least 20% of its
          energy value comes from protein.
        </p>
        <p>
          Notice what the rule doesn't say. It doesn't say the product is healthy. It says a
          sufficient proportion of the product's energy comes from protein to make that particular
          claim. That's useful information, but it's still only one characteristic of the food.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] bg-risk-low/15 p-7 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-low">Source of protein</p>
            <p className="mt-3 text-5xl font-extrabold tabular-nums text-risk-low">12%+</p>
            <p className="mt-2 text-sm font-bold text-muted-foreground">of energy from protein</p>
          </div>
          <div className="rounded-[2rem] bg-risk-free/10 p-7 text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">High protein</p>
            <p className="mt-3 text-5xl font-extrabold tabular-nums text-risk-free">20%+</p>
            <p className="mt-2 text-sm font-bold text-muted-foreground">of energy from protein</p>
          </div>
          <p className="text-center text-sm font-bold text-muted-foreground sm:col-span-2">
            EU nutrition-claim rules, as applied in Ireland.
          </p>
        </Reveal>
      </Section>

      <Prose title="A quick worked example">
        <p>
          Take a hypothetical food with 10 g of protein and 200 kcal of total energy. Using the
          standard conversion of roughly 4 kcal per gram of protein, that 10 g supplies about 40
          kcal. 40 kcal out of 200 kcal is 20% of the energy, so this illustrative product would sit
          right at the high-protein threshold. This is a teaching example, not an audit of a real
          product, but it shows why the percentage, not the gram figure alone, decides the claim.
        </p>
      </Prose>

      <Prose title={'20 g of protein and "high protein" aren\'t exactly the same thing'}>
        <p>
          This can be confusing. A pack might advertise <strong>20 g PROTEIN</strong>. That's
          telling you an <strong>amount</strong>. The regulated claim <strong>HIGH PROTEIN</strong>{" "}
          is based on the <strong>proportion of the product's energy supplied by protein</strong>.
          Those are related concepts, but they're not identical.
        </p>
        <p>
          Serving size also matters. A large product can naturally provide more grams of protein
          simply because you're consuming more food. That's why it's worth looking beyond the
          biggest number printed on the front.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <div className="rounded-[2rem] border border-border bg-background p-6 text-center">
            <p className="text-3xl font-extrabold text-risk-moderate">20 g protein</p>
            <p className="mt-2 text-sm font-bold text-muted-foreground">An amount per portion</p>
          </div>
          <div className="rounded-[2rem] border border-border bg-background p-6 text-center">
            <p className="text-3xl font-extrabold text-risk-free">High protein</p>
            <p className="mt-2 text-sm font-bold text-muted-foreground">20% or more of energy comes from protein</p>
          </div>
        </Reveal>
      </Section>

      <Prose title="Why protein has become such powerful marketing">
        <p>
          Protein is easy to communicate. <strong>20 g PROTEIN</strong> fits neatly across the front
          of a packet. Compare that with "a product with a particular combination of protein, fibre,
          saturated fat, sugar, salt and ingredients". Not quite as catchy.
        </p>
        <p>
          That's why one characteristic can dominate how we perceive an entire product. You'll see
          the same thing with low sugar, high fibre, low fat and no added sugar. Each one can be
          meaningful. None describes the entire food.
        </p>
        <Pull>One number gets the attention.</Pull>
      </Prose>

      <Prose title="Look at the whole nutrition table" tone="surface">
        <p>
          When comparing high-protein foods, protein is obviously worth checking. Then keep going.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {labelRows.map(([name, body, tone]) => (
              <article key={name} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`inline-flex rounded-full px-4 py-2 text-sm font-extrabold ${tone}`}>{name}</span>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">
            Keep reading after protein. One number doesn't replace the others.
          </p>
        </Reveal>
      </Section>

      <Prose title="Compare similar products, not completely different foods">
        <p>
          Context matters. A high-protein yoghurt should usually be compared with another yoghurt. A
          protein bar with another snack or bar you're realistically considering. A protein cereal
          with another breakfast option. Otherwise you can create meaningless comparisons.
        </p>
        <p>
          A protein yoghurt and a packet of nuts can both contain protein. They are still completely
          different foods with different ingredients, serving sizes, nutritional profiles and uses.
        </p>
        <Pull>
          The question isn't "which food has the most protein in the supermarket?" It's "which
          product better fits what I'm actually looking for?"
        </Pull>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-4xl gap-4 text-center sm:grid-cols-3">
          {[
            ["Yoghurt vs yoghurt", "bg-risk-free/10 text-risk-free"],
            ["Bar vs bar", "bg-risk-low/15 text-risk-low"],
            ["Cereal vs cereal", "bg-risk-moderate/10 text-risk-moderate"],
          ].map(([lane, tone]) => (
            <div key={lane} className={`rounded-[2rem] p-6 text-xl font-extrabold ${tone}`}>{lane}</div>
          ))}
        </Reveal>
      </Section>

      <Prose title="High protein doesn't mean low sugar">
        <p>
          A food can be high in protein and still contain sugar. There's no contradiction there.
          "High protein" describes its protein contribution. It doesn't automatically place a limit
          on every other nutrient. Some high-protein products are also deliberately formulated to be
          low in sugar. Others aren't.
        </p>
        <p>
          That's why <strong>high protein</strong> and <strong>low sugar</strong> are separate
          claims. Check both instead of assuming one means the other.
        </p>
      </Prose>

      <Prose title="High protein doesn't mean high fibre either" tone="surface">
        <p>
          Protein and fibre are completely different nutrients. A chicken breast can contain lots of
          protein and essentially no dietary fibre. A food can therefore legitimately qualify as high
          protein while providing very little fibre. Another product might provide both.
        </p>
        <p>
          If fibre matters to the product you're choosing, check it separately. Don't let one strong
          nutritional characteristic create a halo around every other part of the label.
        </p>
        <Pull>Different nutrients. Different information.</Pull>
      </Prose>

      <Prose title="Check the ingredients too">
        <p>
          The nutrition table answers <strong>how much?</strong> The ingredients list answers{" "}
          <strong>what's it made from?</strong> A high-protein yoghurt might get additional protein
          from concentrated milk proteins. A bar might use:
        </p>
        <ul>
          <li>Whey protein</li>
          <li>Milk protein</li>
          <li>Soy protein</li>
          <li>Pea protein</li>
          <li>Other protein-rich ingredients</li>
        </ul>
        <p>
          There's nothing automatically wrong with adding a concentrated protein ingredient. It
          simply tells you something about how the product was formulated. That's worth knowing.
        </p>
      </Prose>

      <Prose title="Added protein isn't automatically better or worse" tone="card">
        <p>
          This is another area where simple rules fail. Imagine ordinary yoghurt naturally containing
          protein, and another yoghurt formulated to contain more. The second product might suit
          someone specifically looking for a higher-protein option. That doesn't automatically make
          the original yoghurt inferior.
        </p>
        <p>
          Likewise, adding protein to a biscuit-style snack doesn't automatically transform every
          other characteristic of that snack. The correct question is: what has actually changed
          about the product? Protein is part of the answer. Not the whole answer.
        </p>
      </Prose>

      <Prose title="Protein bars show this perfectly">
        <p>A protein bar might provide 20 g protein while also containing:</p>
        <ul>
          <li>Sweeteners</li>
          <li>Polyols</li>
          <li>A chocolate coating</li>
          <li>Added fibres</li>
          <li>Flavourings</li>
          <li>Emulsifiers</li>
        </ul>
        <p>
          None of those facts individually tells you whether the product is "good" or "bad". They
          describe the formulation. That's why we previously looked at{" "}
          <Link to="/learn/protein-bars" className={inlineLink}>protein bars</Link> as a complete
          product rather than treating the protein number as a verdict.
        </p>
      </Prose>

      <ArticleImage
        src={yoghurts}
        alt="Illustration of two strawberry yoghurt pots of different sizes with protein, sugar and sweetener icons beside each"
        caption="Two yoghurts, several attributes, no winner badge."
      />

      <Prose title="Protein yoghurt is another good example">
        <p>Suppose you're comparing two strawberry yoghurts.</p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              ["Yoghurt A", ["10 g protein", "Lower sugar", "Contains sweetener"], "text-risk-free"],
              ["Yoghurt B", ["6 g protein", "Higher sugar", "No sweetener"], "text-risk-moderate"],
            ].map(([name, facts, tone]) => (
              <article key={name as string} className="rounded-[2rem] border border-border bg-card p-6">
                <p className={`text-2xl font-extrabold ${tone}`}>{name}</p>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {(facts as string[]).map((fact) => <li key={fact}>{fact}</li>)}
                </ul>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">Which should you buy?</p>
        </Reveal>
      </Section>

      <Prose>
        <p>
          There isn't a universal answer hiding in one number. Maybe you're prioritising protein.
          Maybe you prefer not to use sweeteners. Maybe one has very different saturated fat. Maybe
          the serving sizes aren't the same. The correct comparison comes from looking at the
          attributes that matter <strong>together</strong>.
        </p>
      </Prose>

      <Prose title={'"More protein" has a limit as a shopping strategy'} tone="card">
        <p>
          Once you're deliberately choosing only the product with the largest protein number, you
          can start ignoring what the food actually is. A 25 g protein product isn't automatically
          better than a 20 g protein product simply because 25 is bigger than 20. People's protein
          requirements vary, and foods serve different purposes.
        </p>
        <Pull>
          Does this product provide the amount I'm looking for while also having an overall profile
          I'm comfortable with?
        </Pull>
        <p>That's a much better use of the label.</p>
      </Prose>

      <Prose title="Watch the serving size">
        <p>
          Protein is often advertised per pack or per serving. That's useful, but serving sizes can
          vary dramatically. A 500 ml drink naturally has more opportunity to contain protein than a
          much smaller pot of yoghurt.
        </p>
        <p>
          When comparing different sizes, use the <strong>per 100 g or per 100 ml</strong> values as
          a consistent basis. Then look at the actual portion you'll consume. This gives you both a
          fair comparison and your real-world intake.
        </p>
      </Prose>

      <ArticleImage
        src={frontBack}
        alt="Illustration of a protein drink carton with one large number on the front and a full nutrition table and ingredients list on the back"
        caption="Claim vs context. The front gets your attention. The back helps you decide."
      />

      <Prose title="Front of pack vs back of pack">
        <p>
          Imagine <strong>25 G PROTEIN</strong> across the front. That's the message the
          manufacturer wants you to notice first. Turn it around and you'll find the protein, sugars,
          saturated fat, salt and the ingredients list.
        </p>
        <p>
          None of this makes the protein claim misleading. It gives it context. The front gets your
          attention. The back helps you make the decision.
        </p>
      </Prose>

      <Prose title="High protein and ultra-processing aren't the same question" tone="surface">
        <p>
          Many modern high-protein products are formulated foods. Protein isolates, sweeteners,
          stabilisers, flavourings or emulsifiers may be used to create the final product. That may
          also result in some products being classified as{" "}
          <Link to="/learn/ultra-processed-foods-ireland" className={inlineLink}>ultra-processed</Link>{" "}
          under systems such as NOVA.
        </p>
        <p>
          But high protein doesn't automatically mean ultra-processed. And ultra-processed doesn't
          tell you the exact nutritional profile. They're answering different questions, so Sláinte
          doesn't use one characteristic as a substitute for the others.
        </p>
      </Prose>

      <Prose title="Marketing claims aren't useless">
        <p>In the dairy aisle, the same question comes up with <Link to="/learn/protein-yoghurt" className="font-bold text-primary underline">protein yoghurt</Link>: a 20g pot may be useful, but sugars, ingredients and pot size still matter.</p>
        <p>
          This isn't about distrusting every word on a packet. Regulated nutrition claims can be
          genuinely useful. If a product legally says <strong>HIGH PROTEIN</strong>, you have learned
          something specific about it.
        </p>
        <p>
          The mistake is turning "this food qualifies as high protein" into "therefore this is
          automatically the healthiest option". That's an extra conclusion the claim doesn't
          establish. Use front-of-pack information. Just don't stop there.
        </p>
      </Prose>

      <Prose title="How Sláinte approaches high-protein foods" tone="card">
        <p>
          Sláinte rewards relevant positive nutritional characteristics, including protein, within
          the nutrition component of the score. But protein isn't allowed to erase everything else.
          Otherwise manufacturers could simply add enough protein to a product and receive an
          excellent score regardless of everything else. That's not what we want the Sláinte Score
          to represent.
        </p>
        <p>
          Wondering how much protein you need in the first place? Read{" "}
          <a href="/learn/how-much-protein-per-day" className="font-bold text-primary underline">
            How much protein do you actually need per day?
          </a>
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
        title="The five-second high-protein check"
        items={[
          { title: "How much protein?", body: "Look at the actual grams." },
          { title: "What's the serving size?", body: "Are you comparing like with like?" },
          { title: "What's the sugar?", body: "Don't assume high protein means low sugar." },
          { title: "Saturated fat, salt and fibre?", body: "Check the rest of the nutrition." },
          { title: "What's it made from?", body: "Read the first few ingredients and understand where the protein comes from." },
        ]}
      />

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          '"High protein" has a legal definition in Ireland and the EU.',
          "At least 20% of the food's energy must come from protein.",
          '"Source of protein" has a 12% threshold.',
          "High protein is a characteristic, not a complete health score.",
          "It doesn't automatically mean low sugar.",
          "It doesn't automatically mean high fibre.",
          "Check saturated fat and salt too.",
          "Look at where the protein comes from.",
          "Compare products per 100 g or 100 ml as well as by portion.",
          "Don't let one large number on the front replace the rest of the label.",
          "Sláinte considers protein within the context of the whole product.",
        ]}
      />
    </PageShell>
  );
}
