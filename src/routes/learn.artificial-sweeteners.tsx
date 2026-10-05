import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS, SWEETENER_PENALTY } from "@/services/score/thresholds";
import hero from "@/assets/journal/sweeteners-hero.jpg";
import hazardExposure from "@/assets/journal/sweeteners-hazard-exposure.jpg";
import zeroSugar from "@/assets/journal/sweeteners-zero-sugar.jpg";
import proteinBar from "@/assets/journal/sweeteners-protein-bar.jpg";

const headline = "Artificial Sweeteners Explained: Aspartame, Sucralose & Acesulfame K";
const title = `${headline} | Sláinte`;
const description =
  "What E950, E951 and E955 are, why they are used, what EFSA's ADIs mean, how Irish labels show sweeteners and why zero sugar is not a health verdict.";
const path = "/learn/artificial-sweeteners";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Artificial Sweeteners Explained", to: path },
];

const sweeteners = [
  {
    code: "E950",
    name: "Acesulfame K",
    adi: "15 mg/kg bw/day",
    note: "EFSA re-evaluated in 2025",
    uses: ["Sugar-free drinks", "Energy drinks", "Protein powders and bars", "Chewing gum", "Desserts", "Some dairy products"],
    tone: "bg-risk-free/10 text-risk-free",
  },
  {
    code: "E951",
    name: "Aspartame",
    adi: "40 mg/kg bw/day",
    note: "Must state: contains a source of phenylalanine",
    uses: ["Diet soft drinks", "Sugar-free chewing gum", "Desserts", "Dairy products", "Tabletop sweeteners", "Some food supplements"],
    tone: "bg-risk-moderate/10 text-risk-moderate",
  },
  {
    code: "E955",
    name: "Sucralose",
    adi: "15 mg/kg bw/day",
    note: "EFSA re-evaluated in February 2026",
    uses: ["Drinks", "Protein powders", "Nutrition products", "Desserts", "Sauces", "Tabletop sweeteners"],
    tone: "bg-risk-high/10 text-risk-high",
  },
] as const;

const reasons = [
  ["Less sugar", "Replacing some or all of the sugar can significantly reduce the declared sugar content."],
  ["Fewer calories", "Intense sweeteners contribute little or no meaningful energy at the quantities used."],
  ["Formulation", "Blends such as acesulfame K with sucralose create a particular sweetness profile."],
  ["Consumer demand", "Zero sugar, low sugar, diet and reduced calorie products depend on them."],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "Sugar, salt, saturated fat, fibre and protein", "bg-risk-free"],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "The ingredients and additives used in the product", "bg-risk-moderate"],
  ["Processing and quality", SCORE_WEIGHTS.quality, "Processing signals and the completeness of the product information", "bg-accent-foreground"],
] as const;

const penaltySteps = [1, 2, 3].map((count) =>
  Math.min(SWEETENER_PENALTY.max, SWEETENER_PENALTY.first + (count - 1) * SWEETENER_PENALTY.additional),
);

const faqs = [
  {
    q: "Are artificial sweeteners bad for you?",
    a: "Authorised sweeteners in the EU have undergone safety assessment and are subject to conditions of use. That does not mean all sweeteners are identical or that products containing them are automatically nutritious. Individual sweeteners, dietary exposure and the wider food should be considered separately.",
  },
  {
    q: "Is aspartame safe?",
    a: "Aspartame is authorised for use in the EU. EFSA's current Acceptable Daily Intake is 40 mg per kg of body weight per day. Products containing aspartame also require specific phenylalanine labelling because of the risk to people with PKU.",
  },
  { q: "What is E950?", a: "E950 is acesulfame K, an intense sweetener commonly used in sugar-free drinks and other reduced-sugar products." },
  { q: "What is E951?", a: "E951 is aspartame, an intense low-calorie sweetener used in products including diet drinks, chewing gum and desserts." },
  { q: "What is E955?", a: "E955 is sucralose, an intense non-sugar sweetener found in a range of drinks, foods and tabletop sweeteners." },
  {
    q: "Is sucralose safe?",
    a: "EFSA re-evaluated sucralose in 2026 and maintained its existing ADI of 15 mg per kg of body weight per day. It also identified uncertainties relating to a proposed extension of use under prolonged high-temperature baking conditions.",
  },
  {
    q: "Is a zero-sugar drink healthier than a normal fizzy drink?",
    a: "A zero-sugar version will generally contain much less sugar and fewer calories, but that alone does not provide a complete assessment of the product's nutritional quality.",
  },
  {
    q: "Is stevia an artificial sweetener?",
    a: "Steviol glycosides originate from the stevia plant and are generally described as non-sugar sweeteners rather than artificial sweeteners. Their plant origin does not automatically make a product containing them healthier.",
  },
  {
    q: "Why do protein bars contain sweeteners?",
    a: "Sweeteners allow manufacturers to make products taste sweet while keeping declared sugar relatively low. Many protein bars therefore use one or several sweeteners alongside protein ingredients and flavourings.",
  },
  {
    q: "Did IARC say aspartame causes cancer?",
    a: "IARC classified aspartame as possibly carcinogenic to humans (Group 2B) based on limited evidence, which is a hazard classification. JECFA reviewed the same evidence as part of a risk assessment, which also considers actual exposure, and retained the existing Acceptable Daily Intake.",
  },
];

export const Route = createFileRoute("/learn/artificial-sweeteners")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path: "/learn/artificial-sweeteners", reviewed: "2026-10-05" }),
      faqJsonLd(faqs),
    ],
  }),
  component: SweetenersPage,
});

function Pull({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function SweetenersPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="Zero sugar. No added sugar. Diet. Low calorie."
        intro={
          <>
            <p>
              Turn the packet around and you might find something else instead: aspartame,
              sucralose, acesulfame K. Sweeteners are now found in everything from fizzy drinks and
              chewing gum to protein powders, yoghurts, energy drinks and sauces, and they are some
              of the most debated ingredients on a food label.
            </p>
            <p>
              Some people avoid them completely. Others choose sweetened products because they
              contain less sugar. The reality is more complicated than either "sweeteners are bad"
              or "sugar-free automatically means healthy". Here is what these ingredients are, why
              they are used and what to look for on the label.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustrated zero-sugar drink can, protein bar and yoghurt with E950, E951 and E955 tags"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="What is an artificial sweetener?">
        <p>
          Sweeteners are substances used to give food and drinks a sweet taste without relying
          entirely on ordinary sugar. Many are far sweeter than sugar, so manufacturers only need
          relatively small amounts. Three you will commonly encounter are acesulfame K (E950),
          aspartame (E951) and sucralose (E955).
        </p>
        <p>
          They are often called artificial sweeteners, although the broader term{" "}
          <strong>non-sugar sweeteners</strong> also includes sweeteners from other sources, such
          as steviol glycosides. They are not simply different names for sugar. Each has its own
          properties, permitted uses and safety assessment.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-[1.5rem] border border-border bg-card px-6 py-8 text-center">
              <p className="text-3xl font-extrabold text-primary">Sugar</p>
              <p className="mt-2 text-sm text-muted-foreground">Sweetness plus energy</p>
            </div>
            <span className="text-center text-2xl font-bold text-accent-foreground">vs</span>
            <div className="rounded-[1.5rem] border border-border bg-card px-6 py-8 text-center">
              <p className="text-3xl font-extrabold text-primary">E950 · E951 · E955</p>
              <p className="mt-2 text-sm text-muted-foreground">Intense sweetness in tiny amounts</p>
            </div>
          </div>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">
            Different ingredients. Same purpose: sweetness.
          </p>
        </Reveal>
      </Section>

      <Prose title="Why do food companies use sweeteners?" tone="card">
        <p>
          The obvious answer is to make something sweet without adding as much sugar. But reducing
          sugar only tells you one thing about the food. It does not automatically tell you
          whether the <strong>whole product</strong> is nutritionally strong.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map(([name, body], index) => (
            <article key={name} className="border-t-2 border-accent-foreground/50 pt-5">
              <p className="text-xs font-extrabold tabular-nums text-accent-foreground/70">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-lg font-extrabold text-primary">{name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Section>
        <Reveal className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold text-primary sm:text-4xl">
            The three you will see most
          </h2>
          <div className="mt-9 grid gap-5 lg:grid-cols-3">
            {sweeteners.map((s) => (
              <article key={s.code} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`inline-flex rounded-full px-4 py-1.5 text-sm font-extrabold ${s.tone}`}>
                  {s.code}
                </span>
                <h3 className="mt-4 text-2xl font-extrabold text-primary">{s.name}</h3>
                <p className="mt-3 text-sm font-bold text-primary">ADI: {s.adi}</p>
                <p className="mt-1 text-sm text-muted-foreground">{s.note}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {s.uses.map((use) => (
                    <li key={use} className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-muted-foreground">
                      {use}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Acesulfame K: E950" tone="surface">
        <p>
          Acesulfame potassium, usually shortened to acesulfame K, is an intense sweetener. On an
          Irish ingredients list you might see "Sweetener: acesulfame K" or "Sweetener: E950". It is
          often combined with another sweetener rather than used alone.
        </p>
        <p>
          In 2025, the European Food Safety Authority re-evaluated E950 and established an
          Acceptable Daily Intake of <strong>15 mg per kg of body weight per day</strong>. EFSA's
          exposure estimates were below this level across the population groups assessed.
        </p>
        <p>
          That does not make E950 a nutritional benefit. There is an important difference between
          asking "is this additive authorised at these exposure levels?" and "is this entire
          product a good choice?" Those are two different questions.
        </p>
      </Prose>

      <Prose title="Aspartame: E951">
        <p>
          Aspartame is probably the best-known artificial sweetener. It is around{" "}
          <strong>200 times sweeter than sugar</strong>, so very little is required. On a label it
          appears as "Sweetener: aspartame" or "Sweetener: E951".
        </p>
        <p>
          Products containing it carry an additional labelling requirement: the label must indicate
          that the product <strong>contains a source of phenylalanine</strong>. This matters for
          people with phenylketonuria (PKU), a rare inherited condition in which phenylalanine
          needs to be carefully controlled.
        </p>
        <p>
          For everyone else, the European safety assessment uses an Acceptable Daily Intake of{" "}
          <strong>40 mg per kg of body weight per day</strong>. That level was reconfirmed by EFSA
          in September 2026 while evaluating the aspartame-acesulfame salt, E962.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-3xl rounded-[2rem] border border-border bg-background p-6 sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent-foreground/80">
            On the label
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Ingredients: carbonated water, colour (caramel E150d), acid (phosphoric acid),{" "}
            <mark className="rounded bg-risk-moderate/20 px-1 font-bold text-primary">sweetener (E951)</mark>,
            natural flavourings, acidity regulator.
          </p>
          <p className="mt-4 inline-block rounded-xl bg-risk-moderate/20 px-3 py-2 text-sm font-extrabold text-primary">
            Contains a source of phenylalanine.
          </p>
        </Reveal>
      </Section>

      <Prose title="What about the controversy around aspartame?">
        <p>
          Aspartame has attracted more headlines than any other sweetener. Two questions often get
          mixed together: can something potentially cause harm under some circumstances, and what
          level of exposure presents a meaningful risk in normal use? Health authorities assess
          both hazard and actual exposure when setting safety guidance.
        </p>
        <p>
          In 2023, the International Agency for Research on Cancer (IARC) classified aspartame as
          "possibly carcinogenic to humans" (Group 2B), based on limited evidence. At the same time,
          the Joint FAO/WHO Expert Committee on Food Additives (JECFA) reviewed the same evidence
          and retained the existing Acceptable Daily Intake. Those two conclusions are not
          contradictory: IARC assesses hazard, meaning whether something could cause harm under any
          circumstances, while JECFA carries out a risk assessment that factors in how much people
          actually consume.
        </p>
        <p>
          That is why a headline about a substance being studied for a possible effect does not
          automatically mean ordinary dietary exposure has been declared unsafe. The useful
          approach is neither to ignore research nor to panic over individual headlines, but to
          look at:
        </p>
        <ul>
          <li>What the study actually found</li>
          <li>The amount involved</li>
          <li>Whether the evidence came from humans, animals or laboratory research</li>
          <li>How that exposure compares with normal consumption</li>
          <li>What regulatory assessments currently conclude</li>
        </ul>
      </Prose>

      <ArticleImage
        src={hazardExposure}
        alt="Diagram of hazard and exposure circles combining into risk"
        caption="Can it cause harm, and how much are you exposed to? Risk needs both answers."
        ratio="aspect-[16/10]"
      />

      <Prose title="Sucralose: E955" tone="surface">
        <p>
          Sucralose is another intense sweetener used in sugar-free and reduced-sugar products. It
          appears as "Sweetener: sucralose" or "Sweetener: E955".
        </p>
        <p>
          EFSA completed a new re-evaluation of sucralose in <strong>February 2026</strong> and
          concluded there was no need to change the existing Acceptable Daily Intake of{" "}
          <strong>15 mg per kg of body weight per day</strong>. Estimated dietary exposure was below
          that level across the assessed population groups.
        </p>
        <p>
          EFSA did, however, identify uncertainty around a proposed extension of its use in certain
          baked products under prolonged high-temperature conditions. It is a good example of how
          food safety is not simply "safe forever" or "dangerous". Evidence gets reviewed,
          individual uses are assessed, and recommendations can change. We go through it in detail
          in{" "}
          <Link to="/learn/sucralose-e955" className="font-bold text-primary underline">
            sucralose (E955) and EFSA's 2026 review
          </Link>
          . If you want to know whether a zero-sugar drink is actually better for you, see{" "}
          <Link to="/learn/acesulfame-k-e950" className="font-bold text-primary underline">
            is sugar-free better? Acesulfame K (E950)
          </Link>
          .
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">What does ADI actually mean?</h2>
          <p className="mt-6 text-5xl font-extrabold text-accent-foreground">mg / kg / day</p>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            An Acceptable Daily Intake is an estimate of how much of a substance can be consumed{" "}
            <strong className="text-primary">every day over a lifetime</strong> without appreciable
            health risk, based on the available evidence.
          </p>
          <div className="mt-8 grid gap-4 text-left sm:grid-cols-2">
            <p className="rounded-3xl border border-border bg-background px-6 py-5 text-sm font-bold text-primary">
              It does not mean you should consume this amount every day.
            </p>
            <p className="rounded-3xl border border-border bg-background px-6 py-5 text-sm font-bold text-primary">
              It does not mean going above it once suddenly causes harm.
            </p>
          </div>
        </Reveal>
      </Section>

      <Prose title="Are artificial sweeteners better than sugar?">
        <p>
          It depends what you are asking. Comparing two otherwise similar drinks, replacing sugar
          with an intense sweetener can dramatically reduce the sugar and calorie content. That is a
          real difference.
        </p>
        <p>
          But <strong>less sugar does not automatically mean more nutritious</strong>. A zero-sugar
          fizzy drink can still provide almost no fibre, protein, vitamins or minerals. A protein
          bar might contain little sugar but still be a heavily formulated product.
        </p>
        <Pull>A better question: what does replacing the sugar change about this particular product?</Pull>
      </Prose>

      <Prose title='Does "zero sugar" mean healthy?' tone="surface">
        <p>
          No. "Zero sugar" tells you something very specific: the product contains very little or
          no sugar under the applicable labelling criteria. It does not tell you:
        </p>
        <ul>
          <li>How processed the product is</li>
          <li>Whether it contains sweeteners</li>
          <li>Whether it is high in salt</li>
          <li>Whether it contains useful fibre or protein</li>
          <li>Whether it is nutritionally dense</li>
          <li>Whether it is something you consume occasionally or several times a day</li>
        </ul>
        <p>
          This is one of the biggest problems with front-of-pack marketing. One positive
          characteristic can become the entire identity of the product. The back still matters.
        </p>
      </Prose>

      <ArticleImage
        src={zeroSugar}
        alt="A drink bottle with a large zero sugar claim on the front and its ingredients and nutrition panel on the back"
        caption="One claim is not the whole product."
        ratio="aspect-[16/10]"
      />

      <Prose title="What does the World Health Organization say?">
        <p>
          Regulators assessing a sweetener's <strong>safety</strong> answer a different question
          from health organisations asking whether non-sugar sweeteners are a good{" "}
          <strong>long-term strategy for weight control</strong>.
        </p>
        <p>
          In 2023, the World Health Organization recommended that non-sugar sweeteners should not
          be relied upon to control body weight or reduce the risk of non-communicable diseases
          over the long term. WHO classified that recommendation as conditional and noted it does
          not replace toxicological safety assessments or established acceptable intakes for
          individual sweeteners.
        </p>
      </Prose>

      <Section tone="card">
        <Reveal className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-2">
          {[
            ["Safety assessment", "Can it be consumed within established limits?", "bg-risk-free/10"],
            ["Diet guidance", "Is relying on sweeteners a good long-term dietary strategy?", "bg-risk-moderate/10"],
          ].map(([name, body, tone]) => (
            <article key={name} className={`rounded-[2rem] border border-border p-6 ${tone}`}>
              <h3 className="text-xl font-extrabold text-primary">{name}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
          <p className="text-center text-lg font-extrabold text-accent-foreground sm:col-span-2">
            "Approved within safety limits" does not mean "you need this in your diet". Both can be true.
          </p>
        </Reveal>
      </Section>

      <Prose title="What about stevia?">
        <p>
          Not every non-sugar sweetener is described as artificial. Steviol glycosides are sweet
          compounds derived from the leaves of the <em>Stevia rebaudiana</em> plant, identified in
          the EU within the <strong>E960</strong> group. You will increasingly see them in drinks,
          yoghurts, protein products, snacks and tabletop sweeteners.
        </p>
        <p>
          The same rule applies. "Natural" does not automatically make a sweetener nutritionally
          better, and "artificial" does not automatically mean dangerous. Those words can distract
          from the more useful questions about dose, evidence, nutrition and the overall product.
        </p>
        <Pull>Natural vs artificial is not a health score.</Pull>
      </Prose>

      <Prose title="Sugar alcohols are not quite the same thing" tone="surface">
        <p>
          Polyols, sometimes called sugar alcohols, include erythritol, xylitol, sorbitol and
          maltitol. They are not the same category as intense sweeteners such as aspartame or
          sucralose. Polyols can contribute some energy and may affect digestion.
        </p>
        <p>
          In Ireland and across the EU, foods containing more than 10% added polyols must carry the
          warning: <strong>excessive consumption may produce laxative effects</strong>. This is
          especially relevant to sugar-free sweets, protein bars, low-sugar chocolate and chewing
          gum. If a product says sugar free, it is worth checking what replaced the sugar.
        </p>
      </Prose>

      <Prose title="Why do protein products contain so many sweeteners?">
        <p>
          Take a protein shake or bar. The brand wants it to show 20 g protein while also
          advertising low sugar. But protein ingredients do not necessarily taste like a chocolate
          brownie, caramel biscuit or vanilla milkshake, so manufacturers often use sweeteners and
          flavourings to create that taste without large quantities of sugar.
        </p>
        <p>
          That does not automatically make the product bad. It explains why high protein plus low
          sugar often comes with a longer ingredient list. The front of the pack tells you the
          marketing benefit. The back tells you how they achieved it.
        </p>
      </Prose>

      <ArticleImage
        src={proteinBar}
        alt="Protein bar wrapper reading 20g protein and low sugar beside the back label with highlighted ingredients"
        caption="How did they make it taste sweet? The back label answers it."
        ratio="aspect-[16/10]"
      />

      <Section tone="card">
        <Reveal className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">How Sláinte scores sweetened products</h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Sláinte does not treat artificial sweeteners as though they are sugar, but it does not
            ignore them either. The food score is built from three parts.
          </p>
          <div className="mt-8 flex h-5 overflow-hidden rounded-full">
            {scoreParts.map(([name, weight, , bar]) => (
              <span key={name} className={bar} style={{ width: `${weight * 100}%` }} />
            ))}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {scoreParts.map(([name, weight, body]) => (
              <article key={name}>
                <p className="text-3xl font-extrabold tabular-nums text-primary">{Math.round(weight * 100)}%</p>
                <h3 className="mt-1 text-lg font-extrabold text-primary">{name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-[2rem] border border-border bg-background p-6 sm:p-8">
            <h3 className="text-xl font-extrabold text-primary">The sweetener penalty</h3>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              The first artificial sweetener removes {SWEETENER_PENALTY.first} points, each further
              one removes {SWEETENER_PENALTY.additional} more, capped at {SWEETENER_PENALTY.max}{" "}
              points in total. A sweetened product also cannot reach the Excellent band.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {penaltySteps.map((points, index) => (
                <div key={index} className="rounded-2xl bg-risk-high/10 px-4 py-4 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    {index + 1}
                    {index === 2 ? "+" : ""} sweetener{index ? "s" : ""}
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tabular-nums text-risk-high">−{points}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Sláinte should not reward a manufacturer for replacing a large amount of sugar with
            several intense sweeteners and then treat the product as nutritionally perfect. Equally,
            a zero-sugar product and a very high-sugar alternative are not nutritionally identical.
            The whole product still matters.
          </p>
        </Reveal>
      </Section>

      <Prose title="How to spot sweeteners on an Irish food label">
        <p>
          Foods containing an authorised sweetener generally need the words{" "}
          <strong>with sweetener(s)</strong> near the name of the food. If a product contains both
          added sugar and sweeteners, you will generally see{" "}
          <strong>with sugar(s) and sweetener(s)</strong>.
        </p>
        <p>
          Then check the ingredients for "Sweetener:" followed by E950 or acesulfame K, E951 or
          aspartame, E955 or sucralose. You do not need to memorise every number. You just need to
          know where to look.
        </p>
      </Prose>

      <QuickSteps
        title="Three things to ask when you see a sweetener"
        items={[
          { title: "What did it replace?", body: "If replacing sugar dramatically reduces the sugar content of a drink, that is useful context." },
          { title: "How many are used?", body: "Some products contain one sweetener, others several. Look at the actual formulation." },
          { title: "What is the rest of the product like?", body: "A sweetener tells you almost nothing about protein, fibre, salt, saturated fat, micronutrients or the other ingredients." },
        ]}
      />

      <Prose title="The supermarket test" tone="card">
        <p>
          Next time you are shopping, compare a regular and zero-sugar version of the same product.
          Ignore the front of the pack and turn them around. Look at sugar per 100 ml or 100 g,
          calories, sweeteners and the full ingredients list, then ask: what actually changed?
        </p>
        <p>
          Sometimes the difference will be substantial. Sometimes the healthier-looking version
          simply swaps one trade-off for another.
        </p>
      </Prose>

      <Section>
        <Reveal className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {sweeteners.map((s) => (
            <div key={s.code} className={`rounded-[1.5rem] px-6 py-6 text-center ${s.tone}`}>
              <p className="text-3xl font-extrabold">{s.code}</p>
              <p className="mt-1 text-lg font-extrabold text-primary">{s.name}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "Aspartame is E951. Acesulfame K is E950. Sucralose is E955.",
          "Sweeteners can reduce the sugar and calorie content of foods and drinks.",
          '"Zero sugar" does not automatically mean healthy.',
          "EU-authorised sweeteners are subject to safety assessment and conditions of use.",
          "Safety limits and dietary recommendations answer different questions.",
          "WHO does not recommend relying on non-sugar sweeteners as a long-term weight-control strategy.",
          "Some products contain several sweeteners at once.",
          "Sláinte considers sweeteners alongside nutrition, ingredients and processing.",
        ]}
      />
    </PageShell>
  );
}
