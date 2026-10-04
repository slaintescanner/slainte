import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import hero from "@/assets/journal/acesulfame-hero.jpg";

const headline = "Is Sugar-Free Really Better for You? What Acesulfame K (E950) Actually Means";
const title = "Is Sugar-Free Better for You? Acesulfame K (E950) | Sláinte";
const description =
  "Is sugar-free really better for you? Learn what acesulfame K (E950) is, why it replaces sugar and what EFSA's latest safety assessment actually says.";
const path = "/learn/acesulfame-k-e950";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Acesulfame K (E950)", to: path },
];

const tones = [
  "bg-risk-free/10 text-risk-free",
  "bg-risk-low/15 text-risk-low",
  "bg-risk-moderate/10 text-risk-moderate",
];

const faqs = [
  { q: "Is sugar-free really better for you?", a: "A sugar-free version can contain substantially less sugar and sometimes less energy than a comparable sugar-sweetened product. That doesn't automatically make the entire product nutritionally better. The rest of its nutrition, ingredients and how it fits into the diet still matter." },
  { q: "What is acesulfame K?", a: "Acesulfame K is a non-nutritive sweetener authorised in the EU as food additive E950." },
  { q: "Is acesulfame K safe?", a: "EFSA's 2025 re-evaluation established an ADI of 15 mg/kg body weight per day. Estimated EU exposure was generally below this level across the populations assessed, indicating no safety concern at the assessed exposure levels." },
  { q: "What is E950?", a: "E950 is the European food-additive number for acesulfame K." },
  { q: "What is the ADI for acesulfame K?", a: "The current EFSA Acceptable Daily Intake is 15 mg per kilogram of body weight per day." },
  { q: "Why did the E950 ADI increase?", a: "EFSA's 2025 re-evaluation replaced the previous European ADI of 9 mg/kg/day with 15 mg/kg/day after reviewing the available evidence and updating its toxicological assessment." },
  { q: "Does zero sugar mean no sugar at all?", a: "Under EU rules, a food can make a sugars-free claim when it contains no more than 0.5g of sugars per 100g or 100ml." },
  { q: "Is E950 the same as aspartame or sucralose?", a: "No. E950 is acesulfame K, E951 is aspartame and E955 is sucralose. They are separate additives and are assessed individually." },
];

export const Route = createFileRoute("/learn/acesulfame-k-e950")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path, reviewed: "2026-10-04" }),
      faqJsonLd(faqs),
    ],
  }),
  component: AcesulfamePage,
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

function Pair({ items, caption }: { items: [string, string, string, string][]; caption?: string }) {
  return (
    <Section tone="surface">
      <Reveal className={`mx-auto grid max-w-4xl gap-5 ${items.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {items.map(([kicker, head, body, tone]) => (
          <article key={kicker} className="rounded-[2rem] border border-border bg-card p-6">
            <p className={`text-xs font-extrabold uppercase tracking-[0.24em] ${tone}`}>{kicker}</p>
            <p className="mt-3 text-2xl font-extrabold leading-tight text-primary">{head}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </article>
        ))}
      </Reveal>
      {caption && <p className="mt-5 text-center text-sm font-bold text-muted-foreground">{caption}</p>}
    </Section>
  );
}

function Cards({ items, caption }: { items: [string, string][]; caption?: string }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
        {items.map(([k, v], i) => (
          <article key={k} className={`rounded-[2rem] p-6 ${tones[i % 3]}`}>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em]">{k}</p>
            <p className="mt-2 text-2xl font-extrabold leading-tight">{v}</p>
          </article>
        ))}
      </Reveal>
      {caption && <p className="mt-5 text-center text-sm font-bold text-muted-foreground">{caption}</p>}
    </Section>
  );
}

function AcesulfamePage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="Zero sugar. Sugar-free. No sugar."
        intro={
          <>
            <p>
              Those words can make two versions of the same product look very different. Take a
              regular soft drink and its zero-sugar equivalent. One might contain a significant amount
              of sugar. The other might contain almost none. But sweetness has to come from somewhere,
              and one ingredient you may find instead is <strong>acesulfame K</strong>, or on some
              labels, <strong>E950</strong>.
            </p>
            <p>
              So does replacing sugar with a sweetener automatically make the product better for you?
              Not necessarily. It can make a major difference to the product's sugar and energy
              content, but that is not the same as giving the entire product a nutritional pass.
            </p>
            <p>Here's what E950 actually is, why manufacturers use it and what the latest European safety assessment says.</p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of a regular and a zero-sugar version of the same drink, with an ingredients label showing Sweetener: Acesulfame K (E950) in the zero-sugar version"
        eager
        ratio="aspect-[40/21]"
      />

      <Prose title="What actually replaces the sugar?">
        <p>
          There is no single answer. Different sugar-free products use different formulations. Some
          use acesulfame K, aspartame, sucralose, other authorised sweeteners, or combinations of
          several. So the words <strong>ZERO SUGAR</strong> on the front of the pack don't tell you
          exactly how the sweetness was created. For that, you need the ingredients list.
        </p>
        <p>In this article we're looking at one common example: <strong>acesulfame K, or E950</strong>.</p>
      </Prose>

      <Flow steps={["ZERO SUGAR on the front", "Ingredients on the back", "One or several sweeteners"]} caption="Same claim. Different ingredients." />

      <Prose title="What is acesulfame K?">
        <p>
          Acesulfame K is a <strong>non-nutritive sweetener</strong>. Its European food-additive
          number is <strong>E950</strong>. EFSA describes it as an additive that provides sweetness
          without adding calories or nutritional value, and it is authorised for specified food uses
          in the EU.
        </p>
        <p>
          On an ingredients list you may see <strong>Sweetener: acesulfame K</strong> or{" "}
          <strong>Sweetener: E950</strong>. They identify the same additive. The E number is simply an
          identifier, not a danger score. More on that in{" "}
          <Link to="/learn/e-numbers-ireland" className={a}>what E numbers are</Link>.
        </p>
      </Prose>

      <Flow steps={["E950", "Acesulfame K", "Sweetener", "Sweetness, not nutrition"]} />

      <Prose title="Why use E950 instead of sugar?">
        <p>
          Because manufacturers can create sweetness without needing the same amount of sugar. In a
          soft drink, replacing sugar with intense sweeteners can greatly reduce{" "}
          <strong>sugars</strong> and <strong>energy</strong>. That is a real nutritional difference.
        </p>
        <p>
          But it doesn't automatically change everything else. A zero-sugar drink may still have
          little or no fibre or protein, limited micronutrients, other additives and a highly
          formulated ingredients list. So there are really two different questions:
        </p>
        <Pull>Is the sugar content lower? It may be dramatically lower.</Pull>
        <Pull>Is the whole product automatically healthy? That doesn't follow from the sugar claim alone.</Pull>
      </Prose>

      <Pair
        items={[
          ["What changes", "Sugar ↓  Energy ↓", "The figures a sweetener swap is designed to move.", "text-risk-free"],
          ["What doesn't", "Protein, fibre, ingredients", "The wider nutrition still has to be read separately.", "text-risk-moderate"],
        ]}
      />

      <Prose title="What did EFSA conclude about E950?">
        <p>
          EFSA published a major re-evaluation of acesulfame K on <strong>30 April 2025</strong>. It
          looked at laboratory studies, toxicological animal studies, human intervention studies and
          epidemiological studies, weighed together using a <strong>weight-of-evidence approach</strong>.
        </p>
        <p>
          EFSA set a new Acceptable Daily Intake of{" "}
          <strong>15 mg per kilogram of body weight per day</strong>. The highest estimated exposure
          for European consumers was generally below that ADI across the population groups assessed,
          which EFSA concluded indicated <strong>no safety concern at the assessed exposure levels</strong>.
        </p>
      </Prose>

      <Cards
        items={[
          ["ADI", "15 mg/kg/day"],
          ["Estimated EU exposure", "Generally below the ADI"],
          ["Conclusion", "No safety concern at assessed exposure"],
        ]}
        caption="EFSA, April 2025"
      />

      <Prose title="The ADI actually increased">
        <p>
          Before the 2025 re-evaluation, the European ADI for acesulfame K was{" "}
          <strong>9 mg/kg body weight per day</strong>. The new assessment replaced it with{" "}
          <strong>15 mg/kg</strong>. That doesn't mean anyone is being encouraged to consume more
          E950. An ADI isn't a nutritional target; it's a long-term safety benchmark, and the change
          reflects EFSA's updated assessment of the evidence.
        </p>
      </Prose>

      <Flow steps={["Previous ADI: 9 mg/kg/day", "2025 reassessment", "Current ADI: 15 mg/kg/day"]} caption="A safety benchmark, not an intake target." />

      <Prose title="What does an ADI actually mean?">
        <p>
          ADI stands for <strong>Acceptable Daily Intake</strong>. EFSA defines it as an estimate of
          the amount of a substance that can be consumed daily over a lifetime without an appreciable
          health risk. For E950 that's 15 mg/kg body weight a day, so the figure scales with body
          weight.
        </p>
        <p>
          It isn't the amount you should consume every day, and it isn't a cliff edge where one extra
          milligram suddenly becomes dangerous. It's a risk-assessment tool used to compare estimated
          long-term exposure against a safety level.
        </p>
        <Pull>An ADI is a long-term safety benchmark, not a recommended intake.</Pull>
      </Prose>

      <Prose title="Did EFSA suddenly decide E950 was safer?">
        <p>
          Not quite. EFSA based the new ADI on a <strong>no observed adverse effect level</strong>
          (NOAEL) of <strong>1,500 mg/kg body weight per day</strong> from a two-year study in rats,
          the highest dose tested in that study, and then considered it alongside the wider evidence.
          So the move from 9 to 15 mg/kg/day doesn't mean the ingredient changed. The scientific
          assessment did.
        </p>
      </Prose>

      <Flow steps={["Updated evidence", "Toxicological reference point", "Uncertainty factors", "ADI 15 mg/kg/day"]} />

      <Prose title="Is the 2025 conclusion still current?">
        <p>
          Yes. In <strong>September 2026</strong>, EFSA completed its re-evaluation of{" "}
          <strong>E962, the salt of aspartame-acesulfame</strong>, which separates into its components,
          including acesulfame, once consumed. EFSA reported no safety concerns for the currently
          reported uses and use levels of E950, E951 or E962. So the E950 benchmark set in 2025
          stands.
        </p>
      </Prose>

      <Prose title="Does “safe” mean “good for you”?">
        <p>
          No, and the distinction matters. A food-safety assessment asks whether exposure to an
          additive raises a toxicological concern. A nutrition assessment asks whether the food
          provides useful nutrition. Those aren't interchangeable.
        </p>
        <p>
          A zero-sugar drink with E950 could sit well within safety limits while giving you very
          little nutritionally. Likewise, a food with no sweeteners at all can still be high in sugar,
          salt or saturated fat. Safe doesn't mean nutritious, and natural doesn't automatically mean
          better.
        </p>
      </Prose>

      <Pair
        items={[
          ["Food safety", "Exposure and ADI", "Is the amount people eat within a safe long-term level?", "text-risk-free"],
          ["Nutrition", "The whole product", "Does this food give you anything useful?", "text-risk-low"],
        ]}
        caption="Different questions."
      />

      <Prose title="So is sugar-free better than full sugar?">
        <p>
          Sometimes, for the specific thing you're comparing. On <strong>sugar</strong>, a zero-sugar
          version can contain dramatically less. On <strong>energy</strong>, it may contain
          substantially less too. Those are meaningful differences.
        </p>
        <p>
          But "better" needs context. If one drink has 35g of sugar and another has essentially none,
          the sugar difference is obvious. It still doesn't tell you which is more nutritious overall,
          whether either provides useful nutrients, how often you drink it or what else is in it. A
          claim can be useful without telling you the whole story.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl overflow-x-auto rounded-[2rem] border border-border bg-card">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm sm:text-base">
            <thead>
              <tr className="border-b border-border">
                {["", "Regular drink", "Zero-sugar drink"].map((h) => (
                  <th key={h} scope="col" className="px-5 py-4 text-xs font-extrabold uppercase tracking-[0.14em] text-accent-foreground/80">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Sugar", "Substantial", "Virtually none"],
                ["Energy", "Higher", "Lower"],
                ["Sweeteners", "None", "e.g. E950"],
                ["Protein", "Little or none", "Little or none"],
                ["Fibre", "Little or none", "Little or none"],
                ["Ingredients", "Read the label", "Read the label"],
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

      <Prose title="Does “zero sugar” mean no sugar at all?">
        <p>
          In the EU the regulated claim is generally <strong>"sugars-free"</strong>, and a food can
          only make it when it contains no more than <strong>0.5g of sugars per 100g or 100ml</strong>.
          So a qualifying product can technically contain a very small amount of sugar. Marketing
          wording looks simple; the legal definitions behind it are more precise.
        </p>
      </Prose>

      <Prose title="What about “no added sugar”?">
        <p>
          That's a different claim. A product labelled <strong>no added sugar</strong> can't contain
          added mono- or disaccharides or any other food used for its sweetening properties, but it may
          still contain naturally occurring sugars. Where it does, the label should also say{" "}
          <strong>contains naturally occurring sugars</strong>. It may also use an authorised
          sweetener where the rules allow.
        </p>
      </Prose>

      <Pair
        items={[
          ["Sugars-free", "≤ 0.5g per 100g/ml", "EU nutrition-claim threshold.", "text-risk-free"],
          ["No added sugar", "Nothing added to sweeten", "Natural sugars may still be present.", "text-risk-low"],
          ["With sweeteners", "Sweetness from additives", "Declared near the name of the food.", "text-risk-moderate"],
        ]}
        caption="Different claims. Different meanings."
      />

      <Prose title="How does E950 appear on an Irish food label?">
        <p>
          Additive labelling in Ireland follows EU rules. An additive is generally identified by its{" "}
          <strong>functional class</strong> followed by its <strong>specific name or E number</strong>,
          so you might see <strong>Sweetener: acesulfame K</strong> or <strong>Sweetener: E950</strong>.
        </p>
        <p>
          Foods with authorised sweeteners must also generally carry <strong>with sweetener(s)</strong>{" "}
          near the name of the food, or <strong>with sugar(s) and sweetener(s)</strong> when they
          contain both. So you can often tell a lot about the recipe before you reach the nutrition
          table. See{" "}
          <Link to="/learn/ingredients-list-ireland" className={a}>how to read an ingredients list</Link>.
        </p>
      </Prose>

      <Prose title="Why are sweeteners sometimes combined?">
        <p>
          Read enough zero-sugar drink labels and you'll notice E950 often doesn't appear alone. You
          might see <strong>acesulfame K + aspartame</strong>, or another combination, used to get a
          particular sweetness profile. But they stay separate substances, each with its own
          identity, properties, safety assessment and conditions of use. Being listed together doesn't
          turn them into one ingredient.
        </p>
      </Prose>

      <Flow steps={["Sweeteners: acesulfame K, aspartame", "E950", "E951"]} caption="Listed together, assessed separately." />

      <Prose title="Is E950 the same as aspartame?">
        <p>
          No. Acesulfame K is <strong>E950</strong>, with a current EFSA ADI of 15 mg/kg body weight a
          day. Aspartame is <strong>E951</strong>, with an ADI of 40 mg/kg. Aspartame is a source of
          phenylalanine, so products containing it carry information for people with PKU; acesulfame K
          doesn't have that requirement. Both are sweeteners, but they aren't the same substance. Read
          more in <Link to="/learn/aspartame-e951" className={a}>aspartame (E951) and the evidence</Link>.
        </p>
      </Prose>

      <Prose title="What about sucralose?">
        <p>
          Sucralose is <strong>E955</strong>, and its ADI is also 15 mg/kg body weight a day. The
          numbers happen to match, but that doesn't make the two interchangeable. EFSA assesses each
          additive on its own; its 2026 sucralose review raised a specific uncertainty about
          prolonged high-temperature processing, which isn't the central issue for E950. See{" "}
          <Link to="/learn/sucralose-e955" className={a}>sucralose (E955) and EFSA's 2026 review</Link>.
        </p>
      </Prose>

      <Pair
        items={[
          ["E950", "Acesulfame K", "ADI 15 mg/kg/day. Reassessed April 2025.", "text-risk-low"],
          ["E955", "Sucralose", "ADI 15 mg/kg/day. Reassessed February 2026.", "text-risk-low"],
        ]}
        caption="Same numerical ADI. Different additives."
      />

      <Prose title="What uncertainties did EFSA find?">
        <p>
          A safety assessment doesn't have to answer every possible question. EFSA flagged an impurity
          called <strong>5-chloro-acesulfame</strong>, noting the lack of experimental genotoxicity
          data for it, and recommended either a maximum limit of <strong>0.1 mg/kg</strong> in E950 or
          suitable genotoxicity data. It also recommended a maximum limit for acetylacetamide and lower
          specification limits for lead and mercury.
        </p>
        <p>
          Importantly, EFSA said these uncertainties <strong>did not affect its overall safety
          conclusion</strong>.
        </p>
      </Prose>

      <Pair
        items={[
          ["Overall assessment", "No safety concern", "At estimated exposure levels.", "text-risk-free"],
          ["Recommendations", "Tighter specifications", "For certain impurities, lead and mercury.", "text-risk-moderate"],
        ]}
      />

      <Prose title="Does that mean E950 contains dangerous amounts of lead or mercury?">
        <p>
          No. EFSA was talking about <strong>regulatory specification limits</strong>. It noted that
          the permitted maximums for lead and mercury in the EU specifications were higher than the
          levels actually reported in commercial samples, and recommended tightening them. That's not
          the same as finding that ordinary products with E950 expose people to dangerous levels.
        </p>
      </Prose>

      <Flow steps={["Regulatory maximum", "Commercial samples measured lower", "Recommendation to tighten"]} />

      <Prose title="What about long-term health effects?">
        <p>
          Researchers keep studying non-sugar sweeteners in relation to body weight, appetite, glucose
          regulation, metabolic health and the gut microbiome. Findings vary with the sweetener, dose,
          duration, population, study design and what the comparison group consumed, so one
          observational link or short experiment can't settle long-term questions.
        </p>
        <p>
          EFSA's 2025 assessment weighed human evidence alongside animal and laboratory data. Its
          conclusion at the assessed exposure levels remained no safety concern. That's the current
          European position; it doesn't mean research has stopped.
        </p>
      </Prose>

      <Flow steps={["Individual study", "Multiple study types", "Weight of evidence", "EFSA assessment"]} />

      <Prose title="What about WHO advice on non-sugar sweeteners?">
        <p>
          This is another place where two questions get mixed up. In 2023 WHO recommended that people{" "}
          <strong>not rely on non-sugar sweeteners as a long-term way to control body weight or reduce
          the risk of non-communicable diseases</strong>. That was a nutrition guideline, not a finding
          that authorised sweeteners like E950 are toxic within their ADIs.
        </p>
        <p>
          So both can be true: EFSA finds no safety concern at estimated E950 exposure, and WHO doesn't
          recommend relying on sweeteners for long-term weight control. They're answering different
          questions.
        </p>
      </Prose>

      <Pair
        items={[
          ["EFSA", "Toxicological safety", "Is exposure within a safe level?", "text-risk-free"],
          ["WHO guidance", "Long-term diet strategy", "Should you rely on sweeteners for weight control?", "text-risk-low"],
        ]}
        caption="Different questions."
      />

      <Prose title="Is natural sugar better?">
        <p>
          "Natural" isn't enough information to answer that. Sugar in whole fruit comes with fibre,
          water, vitamins, minerals and plant compounds. Added sugar in a soft drink doesn't. Comparing
          an apple with a zero-sugar fizzy drink only on whether either contains a sweetener misses most
          of what matters. And swapping the sugar in a drink for E950 lowers its sugar without turning
          it into fruit. The whole food matters.
        </p>
      </Prose>

      <Prose title="So should you choose sugar-free?">
        <p>
          It depends on what you're trying to achieve. If you're asking which of two otherwise similar
          drinks has less sugar, the sugar-free one is likely the obvious answer. If you're asking which
          drink gives you the most nutrition, you may need to compare completely different products.
          And if you're having a lot of sweet products every day, switching the sweetener may not answer
          the bigger question.
        </p>
        <Pull>Sugar-free is useful information. It just isn't a complete food philosophy.</Pull>
      </Prose>

      <Pair
        items={[
          ["Want less sugar?", "Compare the sugar figures", "Sugar-free versions usually win this one.", "text-risk-free"],
          ["Want better nutrition?", "Compare the whole product", "That may mean a different product altogether.", "text-risk-low"],
        ]}
      />

      <QuickSteps
        title="What this means when you're shopping"
        items={[
          { title: "Check what replaced the sugar", body: "Turn the pack around and look at the ingredients." },
          { title: "Identify the sweetener", body: "If you see E950, that's acesulfame K." },
          { title: "Compare the sugar", body: "Did the alternative genuinely reduce it?" },
          { title: "Compare energy too", body: "Lower sugar can also change total energy, depending on the product." },
          { title: "Look at the rest of the nutrition", body: "Protein, fibre, saturated fat and salt still matter where relevant." },
          { title: "Look at the whole product", body: "Don't let one ingredient, present or absent, be the final verdict." },
        ]}
      />

      <Prose title="How Sláinte helps">
        <p>
          You shouldn't need to memorise codes to read a label. When you see <strong>E950</strong>,
          Sláinte identifies it as <strong>acesulfame K, a sweetener</strong>, and shows it alongside
          the product's wider nutrition and ingredients, so one E number isn't treated as the whole
          story.
        </p>
        <p>
          For the wider topic, see{" "}
          <Link to="/learn/artificial-sweeteners" className={a}>artificial sweeteners explained</Link>. For
          the other sweeteners, read about{" "}
          <Link to="/learn/aspartame-e951" className={a}>aspartame (E951)</Link> and{" "}
          <Link to="/learn/sucralose-e955" className={a}>sucralose (E955)</Link>. For additives more
          broadly, there's{" "}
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
          <p className="text-4xl font-extrabold text-primary sm:text-5xl">Is sugar-free really better?</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            {["Less sugar? Often.", "Automatically nutritious? No.", "E950 = Acesulfame K", "ADI 15 mg/kg/day"].map((t, i) => (
              <div key={t} className={`rounded-[2rem] p-5 ${tones[i % 3]}`}>
                <p className="font-extrabold leading-tight">{t}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm font-bold text-muted-foreground">Read beyond the front of the pack.</p>
        </Reveal>
      </Section>

      <Takeaways
        items={[
          "Sugar-free can mean substantially less sugar, but it doesn't automatically mean the whole product is good for you.",
          "Different sugar-free products use different sweeteners. E950 is acesulfame K, a non-nutritive sweetener.",
          "EFSA re-evaluated E950 in April 2025 and raised the ADI from 9 to 15 mg/kg body weight/day.",
          "Estimated EU exposure was generally below the new ADI, so EFSA identified no safety concern at assessed exposure levels.",
          "EFSA recommended tighter specifications for some impurities. That didn't change its overall safety conclusion.",
          "E950 is different from aspartame and sucralose, and safety and nutritional quality are different questions.",
          "Check what replaced the sugar, then look at the whole product.",
        ]}
      />
    </PageShell>
  );
}
