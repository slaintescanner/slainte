import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import hero from "@/assets/journal/sucralose-hero.jpg";

const headline = "Sucralose (E955): Is It Safe? What the Evidence Says";
const title = "Sucralose (E955): Is It Safe? What EFSA Says | Sláinte";
const description =
  "What is sucralose (E955), is it safe, and can you cook with it? A clear guide to EFSA's 2026 assessment, the ADI and Irish food labels.";
const path = "/learn/sucralose-e955";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Sucralose (E955)", to: path },
];

const tones = [
  "bg-risk-free/10 text-risk-free",
  "bg-risk-low/15 text-risk-low",
  "bg-risk-moderate/10 text-risk-moderate",
];

const faqs = [
  { q: "What is sucralose?", a: "Sucralose is an intense non-sugar sweetener. Its European food-additive number is E955, and EFSA describes it as approximately 600 times sweeter than sugar." },
  { q: "Is sucralose safe?", a: "EFSA's 2026 re-evaluation concluded that sucralose presents no safety concern at its currently authorised uses and reported use levels. It retained the existing ADI of 15 mg per kg of body weight per day." },
  { q: "What is E955?", a: "E955 is the European food-additive number for sucralose." },
  { q: "What is the ADI for sucralose?", a: "The current Acceptable Daily Intake is 15 mg per kilogram of body weight per day. An ADI is a long-term safety benchmark, not a recommended intake." },
  { q: "Is sucralose safe for baking?", a: "EFSA could not confirm the safety of a proposed expansion of sucralose use into additional fine bakery products because uncertainty remains around possible chlorinated compounds formed during prolonged high-temperature processing. EFSA also noted that this uncertainty may be relevant to high-temperature home baking and frying. This is not the same as concluding that harm from normal home use has been demonstrated." },
  { q: "Does sucralose contain calories?", a: "EFSA describes sucralose as a non-nutritive sweetener that provides sweetness without adding calories or nutritional value." },
  { q: "Is sucralose the same as aspartame?", a: "No. Sucralose is E955 and aspartame is E951. They are different sweeteners with different properties and regulatory assessments." },
  { q: "Does zero sugar mean a product is healthy?", a: "No. Zero sugar describes one characteristic of the product. The rest of its nutrition, ingredients and overall formulation still matter." },
];

export const Route = createFileRoute("/learn/sucralose-e955")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path, reviewed: "2026-10-03" }),
      faqJsonLd(faqs),
    ],
  }),
  component: SucralosePage,
});

const a = "font-bold text-primary underline";

function Pull({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function Flow({ steps, caption }: { steps: string[]; caption?: string }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center sm:flex-row sm:flex-wrap sm:justify-center">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-3 max-sm:flex-col">
            {i > 0 && <span className="text-3xl font-extrabold text-muted-foreground" aria-hidden>→</span>}
            <div className={`rounded-[2rem] px-6 py-5 ${tones[i % 3]}`}>
              <p className="text-lg font-extrabold sm:text-xl">{step}</p>
            </div>
          </div>
        ))}
      </Reveal>
      {caption && <p className="mt-5 text-center text-sm font-bold text-muted-foreground">{caption}</p>}
    </Section>
  );
}

function Pair({ items }: { items: [string, string, string, string][] }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        {items.map(([kicker, head, body, tone]) => (
          <article key={kicker} className="rounded-[2rem] border border-border bg-card p-6">
            <p className={`text-xs font-extrabold uppercase tracking-[0.24em] ${tone}`}>{kicker}</p>
            <p className="mt-3 text-2xl font-extrabold leading-tight text-primary">{head}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </article>
        ))}
      </Reveal>
    </Section>
  );
}

function SucralosePage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="E955. Sucralose. Zero sugar. Low calorie."
        intro={
          <>
            <p>
              Sucralose appears in a wide range of reduced-sugar and sugar-free foods and drinks. It
              is also an ingredient that regularly attracts conflicting claims online. One source
              might tell you it is safe. Another might tell you never to heat it. Another might tell
              you that any product containing it should be avoided.
            </p>
            <p>
              In February 2026, the European Food Safety Authority completed a major re-evaluation of
              sucralose. Its conclusion was more nuanced. EFSA found{" "}
              <strong>no safety concern for sucralose at its currently authorised uses and use levels</strong>,
              and retained the existing Acceptable Daily Intake. But it could not confirm the safety of
              a proposed expansion into some additional baked foods, because of uncertainties about
              what may happen during prolonged high-temperature processing.
            </p>
            <p>Here is what that actually means.</p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of a zero-sugar drink, a yoghurt and a tabletop sweetener beside an ingredients label with Sweetener: Sucralose (E955) highlighted"
        eager
        ratio="aspect-[40/21]"
      />

      <Prose title="What is sucralose?">
        <p>
          Sucralose is an intense non-sugar sweetener. Its European additive number is{" "}
          <strong>E955</strong>. EFSA describes it as approximately{" "}
          <strong>600 times sweeter than sugar</strong>, so much smaller amounts can be used to
          provide sweetness compared with ordinary sugar.
        </p>
        <p>
          Sucralose is authorised in the EU for specified uses in a range of reduced-sugar and
          sugar-free foods and drinks. On an ingredients list you may see{" "}
          <strong>Sweetener: sucralose</strong> or <strong>Sweetener: E955</strong>. They refer to the
          same food additive. If the numbers themselves are new to you, start with{" "}
          <Link to="/learn/e-numbers-ireland" className={a}>what E numbers are</Link>.
        </p>
      </Prose>

      <Flow steps={["E955", "Sucralose", "Sweetener", "~600× sweeter than sugar"]} />

      <Prose title="Why is sucralose used?">
        <p>
          The main reason is sweetness. Sucralose lets manufacturers make sweet products without
          relying on the same quantity of sugar. You may find it in reduced-sugar and sugar-free
          foods, drinks, desserts, dairy products, tabletop sweeteners and some sports-nutrition
          products.
        </p>
        <p>
          Reducing sugar can materially change the sugar and energy content of a product. But that
          does not mean a product with sucralose is healthy, or that sugar-free means nutritionally
          complete. It tells you something specific about how the product was made. You still need
          the rest of the label. For the wider picture, see{" "}
          <Link to="/learn/artificial-sweeteners" className={a}>artificial sweeteners explained</Link>.
        </p>
      </Prose>

      <Flow
        steps={["Sugar-sweetened product", "Reformulation", "Sucralose / E955", "Reduced-sugar product"]}
        caption="A change in how the product is made, not a verdict on it."
      />

      <Prose title="How does sucralose appear on an Irish food label?">
        <p>
          Irish food labelling follows EU rules. Additives used as ingredients are generally declared
          by their <strong>functional class</strong> and their <strong>specific name or E number</strong>,
          so you'll see <strong>Sweetener: sucralose</strong> or <strong>Sweetener: E955</strong>.
        </p>
        <p>
          Foods containing authorised sweeteners must also generally carry the statement{" "}
          <strong>with sweetener(s)</strong> near the name of the food. If the product contains both
          added sugar and sweeteners, the wording is generally{" "}
          <strong>with sugar(s) and sweetener(s)</strong>. More on this in{" "}
          <Link to="/learn/ingredients-list-ireland" className={a}>how to read an ingredients list</Link>.
        </p>
      </Prose>

      <Pair
        items={[
          ["Function", "Sweetener", "Tells you the job the ingredient is doing.", "text-risk-free"],
          ["Identity", "E955 / sucralose", "Tells you exactly which sweetener was used.", "text-risk-low"],
        ]}
      />

      <Prose title="What did EFSA conclude about sucralose in 2026?">
        <p>
          This is the most important current update. EFSA completed its re-evaluation of sucralose as
          a food additive in <strong>February 2026</strong>, weighing the available scientific
          evidence together. It concluded that:
        </p>
        <ul>
          <li>the existing Acceptable Daily Intake did not need to change</li>
          <li>estimated EU dietary exposure was below that ADI across all population groups assessed</li>
          <li>there was no safety concern for the currently reported authorised uses and use levels</li>
        </ul>
        <p>
          The ADI remains <strong>15 mg per kilogram of body weight per day</strong>. That is the
          current European food-safety position.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            ["Current authorised uses", "No safety concern"],
            ["ADI unchanged", "15 mg/kg/day"],
            ["Estimated exposure", "Below the ADI"],
          ].map(([k, v], i) => (
            <article key={k} className={`rounded-[2rem] p-6 ${tones[i % 3]}`}>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em]">{k}</p>
              <p className="mt-2 text-2xl font-extrabold leading-tight">{v}</p>
            </article>
          ))}
        </Reveal>
        <p className="mt-5 text-center text-sm font-bold text-muted-foreground">EFSA, February 2026</p>
      </Section>

      <Prose title="What does an ADI of 15 mg/kg actually mean?">
        <p>
          ADI stands for <strong>Acceptable Daily Intake</strong>. It is a long-term safety
          benchmark: an amount that can be consumed daily over a lifetime without appreciable health
          risk, based on the available evidence.
        </p>
        <p>
          It is not an amount you should aim to consume every day. And going slightly above it on one
          occasion does not automatically cause harm. Risk assessors use the ADI to compare estimated
          long-term dietary exposure against an established safety level.
        </p>
        <Pull>An ADI is a safety benchmark, not a recommended intake.</Pull>
      </Prose>

      <Prose title="Was the ADI changed in 2026?">
        <p>
          No. The previous ADI was also 15 mg/kg body weight per day, and after its updated review
          EFSA concluded there was no need to revise it. The highest estimated exposure across EU
          population groups remained below that level. That is why the 2026 conclusion for{" "}
          <strong>currently authorised uses</strong> was no safety concern.
        </p>
      </Prose>

      <Flow steps={["Previous ADI: 15 mg/kg/day", "2026 re-evaluation", "ADI stays 15 mg/kg/day"]} />

      <Prose title="Then why were there headlines about heating sucralose?">
        <p>
          Because EFSA was answering <strong>two different questions</strong>. First: is sucralose
          safe under its currently authorised uses? EFSA concluded yes, at the assessed uses and
          exposure levels. Second: can its permitted use safely be expanded into more fine bakery
          products? Here EFSA could <strong>not</strong> reach the same conclusion, because of
          uncertainty around prolonged exposure to high temperatures.
        </p>
      </Prose>

      <Pair
        items={[
          ["Current authorised uses", "No safety concern identified", "Assessed uses and reported use levels.", "text-risk-free"],
          ["Proposed extra bakery uses", "Safety could not be confirmed", "Uncertainty over prolonged high-temperature baking.", "text-risk-moderate"],
        ]}
      />

      <Prose title="What happens when sucralose is heated?">
        <p>
          Evidence considered in the 2026 review indicated that at high temperatures for long
          periods, chlorine from sucralose could potentially move onto other molecules and form
          chlorinated compounds. The health effects of those compounds are not sufficiently
          understood.
        </p>
        <p>
          Because that uncertainty could not be dismissed, EFSA could not confirm the safety of
          expanding sucralose into more fine bakery wares without limits on temperature and time.
          That is different from saying heating sucralose has been proven dangerous. What the
          evidence supports is narrower:
        </p>
        <Pull>
          There is unresolved uncertainty around possible breakdown products under prolonged
          high-temperature conditions.
        </Pull>
      </Prose>

      <Flow steps={["Sucralose", "Prolonged high heat", "Possible chlorinated compounds", "Uncertainty remains"]} />

      <Prose title="Does that apply to home cooking too?">
        <p>
          Potentially, which is why EFSA raised it. Temperature, cooking time and the amount of
          sweetener used vary a lot in home kitchens, so EFSA said the formation of chlorinated
          compounds during high-temperature home cooking with sucralose, including{" "}
          <strong>baking or frying</strong>, could not be excluded. It recommended that the European
          Commission consider the issue.
        </p>
        <p>
          That still does not establish that ordinary home baking with sucralose causes harm. It
          identifies an area where the evidence does not yet allow the uncertainty to be dismissed.
        </p>
      </Prose>

      <Prose title="Does this mean sucralose in a cold drink is unsafe?">
        <p>
          That isn't what EFSA concluded. It said the high-temperature conditions behind this
          uncertainty are <strong>not expected during industrial processing of foods under the
          currently authorised uses of E955</strong>. Its conclusion for those uses remained no
          safety concern at the reported uses and use levels. The uncertainty relates to particular
          high-temperature conditions and the proposed new uses, not to every food that contains
          sucralose.
        </p>
      </Prose>

      <Pair
        items={[
          ["Cold drink", "Current authorised use", "No safety concern at reported use levels.", "text-risk-free"],
          ["Long, hot baking", "A different question", "Where EFSA's uncertainty sits.", "text-risk-moderate"],
        ]}
      />

      <Prose title="Did EFSA look at more than heating?">
        <p>
          Yes. The re-evaluation was a broad safety assessment covering biological and toxicological
          evidence, exposure and the substance's technical specifications. As well as keeping the
          ADI, EFSA recommended tighter specifications for sucralose, including limits for certain
          impurities and lead.
        </p>
        <p>
          That is another reason a regulatory conclusion shouldn't be squeezed into "safe" or
          "toxic". An assessment can find authorised exposure acceptable while still pointing out
          specifications that could be improved, or areas that need more evidence.
        </p>
      </Prose>

      <Prose title="Is sucralose better than sugar?">
        <p>
          It depends on what you're comparing. Replacing sugar with sucralose can substantially
          reduce sugar, and potentially energy, in certain products. That's a meaningful difference.
          But a zero-sugar drink doesn't gain fibre, protein, fruit, vegetables or meaningful
          micronutrients just because the sugar has gone. "Less sugar" can be true without
          "nutritionally excellent" also being true.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl overflow-x-auto rounded-[2rem] border border-border bg-card">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b border-border">
                {["", "Sugar", "Energy", "Sweetener", "Wider nutrition"].map((h) => (
                  <th key={h} scope="col" className="px-5 py-4 text-xs font-extrabold uppercase tracking-[0.14em] text-accent-foreground/80">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Regular drink", "Substantial", "Higher", "None", "Read the label"],
                ["Zero-sugar drink", "Virtually none", "Lower", "Sucralose / E955", "Read the label"],
              ].map((row) => (
                <tr key={row[0]} className="border-b border-border/60 last:border-0">
                  {row.map((c, i) => (
                    <td key={i} className={i === 0 ? "px-5 py-4 font-bold text-primary" : "px-5 py-4 text-muted-foreground"}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </Section>

      <Prose title="Does sucralose have calories?">
        <p>
          EFSA describes sucralose as a <strong>non-nutritive sweetener</strong>: it provides
          sweetness without adding calories or nutritional value. That's one reason it's used when
          manufacturers want sweetness without comparable amounts of sugar. But no calories from the
          sweetener is not a nutrition score for the whole product.
        </p>
      </Prose>

      <Prose title="What about gut health and the microbiome?">
        <p>
          Sucralose and other non-sugar sweeteners have been studied for possible effects on the gut
          microbiome and metabolism. This research is still developing, and studies differ in design,
          dose, population and findings.
        </p>
        <p>
          The current European assessment does <strong>not</strong> conclude that ordinary authorised
          exposure to sucralose damages the gut. Nor would it be accurate to say every possible
          biological effect has been ruled out for good. Individual studies can raise questions;
          regulatory assessment weighs the whole body of evidence together. In 2026, that assessment
          still found no safety concern for current authorised uses.
        </p>
      </Prose>

      <Flow steps={["Individual studies", "Wider body of evidence", "EFSA 2026: no concern for current uses"]} />

      <Prose title="Is “zero sugar” enough information?">
        <p>
          No. It tells you the product meets the criteria behind that claim. It doesn't tell you the
          salt, saturated fat, protein, fibre, energy, ingredients or how processed it is. Different
          zero-sugar products can also use different sweeteners or combinations of them. So when you
          see <strong>ZERO SUGAR</strong>, turn the pack around and see how the product was actually
          made.
        </p>
        <Pull>One claim is not the whole product.</Pull>
      </Prose>

      <Prose title="Sucralose vs aspartame: are they the same?">
        <p>
          No. Both are intense sweeteners, but they are different substances:{" "}
          <strong>sucralose is E955</strong> and <strong>aspartame is E951</strong>. They have
          different chemical properties, different safety assessments and different labelling.
          Aspartame is a source of phenylalanine, so it carries extra labelling for people with PKU;
          sucralose doesn't carry that requirement. Read more in{" "}
          <Link to="/learn/aspartame-e951" className={a}>aspartame (E951) and the evidence</Link>.
        </p>
      </Prose>

      <Pair
        items={[
          ["E955", "Sucralose", "About 600 times sweeter than sugar. ADI 15 mg/kg/day.", "text-risk-low"],
          ["E951", "Aspartame", "About 200 times sweeter than sugar. Phenylalanine labelling.", "text-risk-low"],
        ]}
      />

      <QuickSteps
        title="What this means when you're shopping"
        items={[
          { title: "Identify it", body: "E955 = sucralose." },
          { title: "Understand why it's there", body: "It provides sweetness without needing the same amount of sugar." },
          { title: "Check what it replaced", body: "Is the product substantially lower in sugar than the alternative?" },
          { title: "Check the whole nutrition panel", body: "Look at the other figures that matter for that type of food." },
          { title: "Think about how it's used", body: "A cold drink and something baked for a long time at high heat raise different questions after EFSA's 2026 assessment." },
          { title: "Don't let one ingredient decide", body: "The rest of the food still matters." },
        ]}
      />

      <Prose title="How Sláinte helps">
        <p>
          You shouldn't need to memorise E950, E951, E955 and every other additive number to
          understand a label. Sláinte translates <strong>E955</strong> into{" "}
          <strong>Sucralose, sweetener</strong> and shows it alongside the rest of the product, so
          you see the ingredient in context rather than judging from the number alone.
        </p>
        <p>
          For more, see <Link to="/learn/artificial-sweeteners" className={a}>artificial sweeteners explained</Link>,{" "}
          <Link to="/learn/e-numbers-ireland" className={a}>what are E numbers?</Link> and{" "}
          <Link to="/learn/common-food-additives-ireland" className={a}>10 common food additives on Irish labels</Link>.
        </p>
        <div className="pt-2">
          <Button asChild className="h-12 rounded-full px-8 text-base font-bold">
            <Link to="/scan">Scan a product →</Link>
          </Button>
        </div>
      </Prose>

      <ArticleFaq items={faqs} />

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="text-5xl font-extrabold text-primary sm:text-6xl">E955 = Sucralose</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            {["Sweetener", "~600× sweeter than sugar", "ADI 15 mg/kg/day", "High-heat use: uncertainty remains"].map((t, i) => (
              <div key={t} className={`rounded-[2rem] p-5 ${tones[i % 3]}`}>
                <p className="font-extrabold leading-tight">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm font-bold text-muted-foreground">
            Understand the ingredient. Then look at the whole product.
          </p>
        </Reveal>
      </Section>

      <Takeaways
        items={[
          "Sucralose is an intense sweetener. Its E number is E955, and EFSA describes it as around 600 times sweeter than sugar.",
          "EFSA completed a major re-evaluation in February 2026. The ADI stays at 15 mg/kg body weight/day.",
          "Estimated EU exposure was below the ADI in every population group assessed, and EFSA found no safety concern for current authorised uses.",
          "EFSA could not confirm the safety of extending sucralose into more bakery uses, because of possible chlorinated compounds under prolonged high heat.",
          "EFSA also flagged high-temperature home baking and frying for consideration. That is not the same as proving heated sucralose causes harm.",
          "Zero sugar doesn't automatically mean nutritionally strong. Identify the ingredient, understand its job, then look at the whole product.",
        ]}
      />
    </PageShell>
  );
}
