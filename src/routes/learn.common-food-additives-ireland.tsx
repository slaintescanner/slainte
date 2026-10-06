import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/common-additives-hero.jpg";
import scan from "@/assets/journal/common-additives-scan.jpg";

const headline = "10 Common Food Additives on Irish Food Labels, Explained";
const title = "10 Common Food Additives on Irish Food Labels | Sláinte";
const description =
  "What are E300, E322, E415, E621, E950 and other food additives? Learn what 10 common additives do and how to read them on Irish food labels.";
const path = "/learn/common-food-additives-ireland";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Common Food Additives", to: path },
];

const tones = [
  "bg-risk-free/10 text-risk-free",
  "bg-risk-low/15 text-risk-low",
  "bg-risk-moderate/10 text-risk-moderate",
];

const grid = [
  ["E300", "Ascorbic acid", "Antioxidant"],
  ["E322", "Lecithins", "Emulsifier"],
  ["E330", "Citric acid", "Acidity control"],
  ["E415", "Xanthan gum", "Texture and stability"],
  ["E440", "Pectins", "Gelling"],
  ["E621", "Monosodium glutamate", "Flavour enhancer"],
  ["E202", "Potassium sorbate", "Preservative"],
  ["E250", "Sodium nitrite", "Preservative"],
  ["E950", "Acesulfame K", "Sweetener"],
  ["E951", "Aspartame", "Sweetener"],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "bg-risk-free"],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "bg-risk-moderate"],
  ["Processing and quality", SCORE_WEIGHTS.quality, "bg-accent-foreground"],
] as const;

const faqs = [
  { q: "What does an E number mean?", a: "An E number identifies a food additive approved for specified uses within the European food-additive system. The number is an identifier, not a health rating." },
  { q: "Are E numbers safe?", a: "Food additives authorised in the EU undergo safety assessment and are subject to specified conditions of use. That does not mean every additive is identical or that the presence of an authorised additive tells you the nutritional quality of the whole food." },
  { q: "What is E300?", a: "E300 is ascorbic acid, also known as vitamin C. When used as a food additive it can perform functions including acting as an antioxidant." },
  { q: "What is E322?", a: "E322 identifies lecithins. Lecithins can be used as emulsifiers to help form or maintain mixtures of ingredients that do not naturally mix easily." },
  { q: "What is E621?", a: "E621 is monosodium glutamate, commonly known as MSG. It is used as a flavour enhancer." },
  { q: "What is E950?", a: "E950 is acesulfame K, an intense sweetener. EFSA's current Acceptable Daily Intake is 15 mg per kg of body weight per day." },
  { q: "What is E951?", a: "E951 is aspartame, an intense sweetener. EFSA's current Acceptable Daily Intake is 40 mg per kg of body weight per day." },
  { q: "Does more E numbers mean a food is worse?", a: "Not necessarily. Different additives perform different functions and have different evidence and conditions of use. The number of additives alone does not establish the nutritional quality of a food." },
];

export const Route = createFileRoute("/learn/common-food-additives-ireland")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path, reviewed: "2026-09-30" }),
      faqJsonLd(faqs),
    ],
  }),
  component: CommonAdditivesPage,
});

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
      <Reveal className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-center sm:flex-row sm:justify-center">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-3 max-sm:flex-col">
            {i > 0 && <span className="text-3xl font-extrabold text-muted-foreground" aria-hidden>→</span>}
            <div className={`rounded-[2rem] px-6 py-5 ${tones[Math.min(i, 2)]}`}>
              <p className="text-xl font-extrabold">{step}</p>
            </div>
          </div>
        ))}
      </Reveal>
      {caption && <p className="mt-5 text-center text-sm font-bold text-muted-foreground">{caption}</p>}
    </Section>
  );
}

const a = "font-bold text-primary underline";

function CommonAdditivesPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="E300. E322. E415. E621. E950."
        intro={
          <>
            <p>
              An ingredients list can quickly start looking like a set of codes rather than
              something designed to help you understand your food. But an E number is not a
              warning score. It identifies a food additive authorised for specified uses under
              European food rules.
            </p>
            <p>
              Additives can perform very different jobs. Some help preserve food. Others keep
              ingredients mixed, control acidity, change texture, enhance an existing flavour or
              provide sweetness. Here are 10 useful examples you may come across on food labels in
              Ireland, what they mean and why they might be in a product.
            </p>
            <p>
              This is not a ranking of Ireland's ten most-used additives, and the numbers do not
              run from "best" to "worst". It is a practical guide to ten additives worth
              recognising.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of an ingredients label with coloured highlights surrounded by an orange, a lemon, jam, chocolate, a noodle bowl and a soft drink can"
        eager
        ratio="aspect-[40/21]"
      />

      <Prose title="Before the list: what does an E number actually mean?">
        <p>
          E numbers are used to identify approved food additives within the European system. Food
          additives used in the EU must be authorised and listed with conditions governing their
          use. Authorisation considers safety, technological need and whether the proposed use
          could mislead consumers.
        </p>
        <p>
          The E number identifies the additive. It does not tell you whether the overall food is
          nutritionally strong or weak. For the bigger picture, see our guide to{" "}
          <Link to="/learn/e-numbers-ireland" className={a}>E numbers</Link>.
        </p>
        <p>
          On an ingredients list, an additive will generally be shown using its{" "}
          <strong>functional class</strong> followed by its specific name or E number. For
          example, <strong>Preservative: sodium nitrite</strong> or{" "}
          <strong>Preservative: E250</strong>. The word <strong>preservative</strong> tells you
          what the ingredient is doing in that food. <strong>E250</strong> tells you which additive
          it is. More on this in{" "}
          <Link to="/learn/ingredients-list-ireland" className={a}>how to read an ingredients list</Link>.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <article className="rounded-[2rem] border border-border bg-card p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">Function</p>
            <p className="mt-3 text-2xl font-extrabold text-primary">Preservative</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">What the additive is doing in this food.</p>
          </article>
          <article className="rounded-[2rem] border border-border bg-card p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-moderate">Identity</p>
            <p className="mt-3 text-2xl font-extrabold text-primary">E250 / Sodium nitrite</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Which additive it is.</p>
          </article>
        </Reveal>
      </Section>

      <Prose title="1. E300: Ascorbic acid" tone="card">
        <p>
          <strong>E300 is ascorbic acid.</strong> You may know it better as{" "}
          <strong>vitamin C</strong>. When used as a food additive, ascorbic acid can perform
          functions including acting as an antioxidant. FSAI also notes that an additive can have
          more than one technological function depending on how it is used in a particular food.
        </p>
        <p>
          Antioxidants help protect food from deterioration caused by oxidation. E300 is a useful
          first example because it demonstrates something important:
        </p>
        <Pull>An E number does not automatically mean an unfamiliar or inherently harmful substance.</Pull>
        <p>The useful question is what the substance actually is and what role it is performing.</p>
      </Prose>

      <Flow steps={["E300", "Ascorbic acid", "Vitamin C"]} caption="Function here: antioxidant." />

      <Prose title="2. E322: Lecithins">
        <p>
          <strong>E322 identifies lecithins.</strong> Lecithins can be used as emulsifiers. An
          emulsifier helps form or maintain a mixture of substances that do not normally mix
          easily, such as oil and water. That property is useful in foods where manufacturers need
          fats and water-based ingredients to remain evenly distributed.
        </p>
        <p>
          You might therefore see <strong>Emulsifier: lecithins</strong> or{" "}
          <strong>Emulsifier: E322</strong> on an ingredients list. "Emulsifier" is the function.
          "Lecithins" or "E322" identifies the additive. Read more about{" "}
          <Link to="/learn/emulsifiers" className={a}>how emulsifiers work</Link>.
        </p>
      </Prose>

      <Prose title="3. E330: Citric acid" tone="card">
        <p>
          <strong>E330 is citric acid.</strong> Citric acid occurs naturally in foods,
          particularly citrus fruits, but its use as a food additive is regulated separately. In
          food manufacturing it can perform functions including controlling acidity. Acidity can
          affect characteristics such as:
        </p>
        <ul>
          <li>taste</li>
          <li>product stability</li>
          <li>how ingredients behave</li>
          <li>the conditions in which some microorganisms can grow</li>
        </ul>
        <p>
          The fact that citric acid also occurs naturally does not make every product containing
          E330 automatically good for you. Likewise, the fact that it has an E number does not make
          it automatically harmful. It tells you what the ingredient is. The rest of the product
          still matters.
        </p>
      </Prose>

      <Prose title="4. E415: Xanthan gum">
        <p>
          <strong>E415 is xanthan gum.</strong> It can be used to modify the texture and stability
          of food. You'll encounter xanthan gum in various formulated products, where relatively
          small amounts can affect thickness or help maintain a consistent structure.
        </p>
        <p>
          The important point is that terms such as <strong>thickener</strong> and{" "}
          <strong>stabiliser</strong> describe what an ingredient is doing. They are not health
          classifications. Whether the product makes sense for you still depends on the full
          ingredients list, nutrition information and what you're comparing it with.
        </p>
      </Prose>

      <Prose title="5. E440: Pectins" tone="card">
        <p>
          <strong>E440 identifies pectins.</strong> Pectins occur naturally in plant material,
          including fruit. When used as food additives, pectins can perform functions such as
          helping form gels. That's useful in products where manufacturers need a particular
          consistency or structure.
        </p>
        <p>
          Jam is an easy way to understand the idea. Pectin helps create the characteristic
          gel-like texture associated with many jams and fruit preparations. This is another
          example of why "natural" and "E number" are not opposites.
        </p>
        <Pull>
          A substance can occur naturally and also have an E number when it is used as an
          authorised food additive.
        </Pull>
      </Prose>

      <Flow steps={["Fruit", "E440 Pectins", "Gelling"]} caption="Why jam sets." />

      <Prose title="6. E621: Monosodium glutamate">
        <p>
          <strong>E621 is monosodium glutamate</strong>, commonly known as <strong>MSG</strong>.
          MSG is used as a flavour enhancer. Under EU rules, flavour enhancers are additives used
          to enhance the existing taste or smell of food. Glutamate itself also occurs naturally in
          foods.
        </p>
        <p>
          When monosodium glutamate is deliberately used as an additive, an ingredients list may
          identify it as <strong>Flavour enhancer: monosodium glutamate</strong> or{" "}
          <strong>Flavour enhancer: E621</strong>. Its presence does not tell you the sugar, salt,
          saturated fat, fibre or protein content of the product. For that, you still need the rest
          of the label. For the safety evidence and the headache question, see{" "}
          <Link to="/learn/msg-e621" className="font-bold text-primary underline">whether MSG is bad for you</Link>.
        </p>
      </Prose>

      <Prose title="7. E202: Potassium sorbate" tone="card">
        <p>
          <strong>E202 is potassium sorbate.</strong> It is an authorised preservative for
          specified food uses. Preservatives are additives that help prolong shelf life by
          protecting food against deterioration caused by microorganisms. Exactly where an additive
          can be used, and under what conditions, depends on the individual additive and food
          category.
        </p>
        <p>
          So seeing <strong>Preservative: E202</strong> tells you that potassium sorbate is being
          used for a preservation function. It does not tell you whether the whole product has a
          favourable nutritional profile. See{" "}
          <Link to="/learn/preservatives" className={a}>what preservatives do</Link>.
        </p>
      </Prose>

      <Prose title="8. E250: Sodium nitrite">
        <p>
          <strong>E250 is sodium nitrite.</strong> It is authorised for specified uses including
          certain cured meat products. Nitrite is an interesting example because there are genuine
          benefits and genuine considerations to understand.
        </p>
        <p>
          In cured meat production, nitrite contributes to preservation and helps inhibit the
          growth of microorganisms including <strong>Clostridium botulinum</strong>, the bacterium
          associated with botulism. It also contributes to characteristics of cured meat such as
          colour and flavour.
        </p>
        <p>
          At the same time, nitrite can contribute under some conditions to the formation of
          compounds called <strong>nitrosamines</strong>, some of which are carcinogenic. This is
          why the useful conclusion is neither "E250 is good" nor "E250 is bad". Its use is
          regulated, with permitted foods and levels specified in legislation. Our deep-dive covers{" "}
          <Link to="/learn/sodium-nitrite-e250" className="font-bold text-primary underline">nitrites in cured meat</Link>{" "}
          in full.
        </p>
        <p>
          E250 is a good example of why food-additive discussions need to consider{" "}
          <strong>function, exposure and conditions of use</strong>, rather than just the name of
          the ingredient.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl items-center gap-4 text-center sm:grid-cols-3">
          <div className="rounded-[2rem] bg-risk-free/10 p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">Benefit</p>
            <p className="mt-2 text-xl font-extrabold text-primary">Preservation and control of C. botulinum</p>
          </div>
          <div className="rounded-[2rem] bg-risk-low/15 p-6">
            <p className="text-xl font-extrabold text-primary">Controlled conditions of use</p>
          </div>
          <div className="rounded-[2rem] bg-risk-high/10 p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-high">Consideration</p>
            <p className="mt-2 text-xl font-extrabold text-primary">Nitrosamine formation</p>
          </div>
        </Reveal>
      </Section>

      <Prose title="9. E950: Acesulfame K" tone="card">
        <p>
          <strong>E950 is acesulfame K</strong>, an intense sweetener. You'll find it in some
          sugar-free or reduced-sugar foods and drinks, sometimes alongside another sweetener.
        </p>
        <p>
          EFSA completed a re-evaluation of acesulfame K in 2025. It established an Acceptable
          Daily Intake of <strong>15 mg per kg of body weight per day</strong>. EFSA reported that
          its estimated consumer exposures were generally below that level across the population
          groups assessed.
        </p>
        <p>
          An Acceptable Daily Intake is a safety benchmark for long-term exposure. It is not a
          nutritional recommendation and it does not mean a product containing E950 is
          automatically a good choice. Those are different questions. See{" "}
          <Link to="/learn/artificial-sweeteners" className={a}>artificial sweeteners explained</Link>.
        </p>
      </Prose>

      <Prose title="10. E951: Aspartame">
        <p>
          <strong>E951 is aspartame</strong>, another intense sweetener. It can be used in
          authorised food categories including certain sugar-free or energy-reduced products.
        </p>
        <p>
          For aspartame, there is also an important labelling consideration relating to{" "}
          <strong>phenylalanine</strong> because people with phenylketonuria, or PKU, need to
          restrict phenylalanine.
        </p>
        <p>
          The current EFSA Acceptable Daily Intake for aspartame is{" "}
          <strong>40 mg per kg of body weight per day</strong>. That level was reconfirmed by EFSA
          in September 2026 as part of its assessment of the salt of aspartame-acesulfame, E962.
        </p>
        <p>
          Again, an ADI is about safety at long-term exposure levels. It does not mean products
          containing aspartame are automatically nutritious. Nor does the presence of aspartame
          alone establish that a product is harmful. The entire formulation still matters. More on{" "}
          <Link to="/learn/aspartame-e951" className={a}>what the evidence says about E951</Link>.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          {[["E950", "Acesulfame K", "ADI: 15 mg/kg body weight/day"], ["E951", "Aspartame", "ADI: 40 mg/kg body weight/day"]].map(([code, name, adi]) => (
            <article key={code} className="rounded-[2rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-low">{code} · Sweetener</p>
              <p className="mt-3 text-2xl font-extrabold text-primary">{name}</p>
              <p className="mt-2 text-sm font-bold text-muted-foreground">{adi}</p>
            </article>
          ))}
        </Reveal>
      </Section>

      <Prose title="The number itself is not a danger scale" tone="card">
        <p>E numbers are identifiers. They are not ratings. So:</p>
        <Pull>E950 is not automatically more concerning than E300 because 950 is a bigger number.</Pull>
        <Pull>E300 does not mean a product scored 300 on some additive scale.</Pull>
        <p>
          The numbering system helps identify additives across the European food system. To
          understand what an E number means, identify the actual additive.
        </p>
      </Prose>

      <Prose title="One additive can have more than one function">
        <p>
          The same additive can sometimes perform different technological functions depending on
          the food. FSAI gives ascorbic acid as an example. It can be used as an antioxidant or as
          a flour treatment agent depending on the application.
        </p>
        <p>
          That's why the functional class printed before the ingredient can be useful. It tells you
          what role the additive is performing <strong>in that product</strong>. So don't assume an
          additive has exactly one purpose everywhere it appears.
        </p>
      </Prose>

      <Flow steps={["E300 Ascorbic acid", "Antioxidant or flour treatment agent"]} caption="Function depends on use." />

      <QuickSteps
        title="What this means when you're shopping"
        items={[
          { title: "What is it?", body: "Turn E950 into acesulfame K, or E322 into lecithins." },
          { title: "What is it doing?", body: "Preservative, emulsifier, sweetener, antioxidant, flavour enhancer or thickener." },
          { title: "What does that tell you?", body: "Something about how the food has been formulated, not necessarily its entire nutritional quality." },
          { title: "What does the rest of the label say?", body: "Main ingredients, sugars, saturated fat, salt, fibre, protein, portion size and what you're comparing it with." },
        ]}
      />

      <Prose title="How Sláinte helps">
        <p>
          Sláinte is designed to do that translation quickly. Instead of seeing{" "}
          <strong>E300</strong>, you can understand that you're looking at{" "}
          <strong>ascorbic acid</strong>. Instead of <strong>E621</strong>, you can see{" "}
          <strong>monosodium glutamate</strong>. Instead of <strong>E950</strong>, you can see{" "}
          <strong>acesulfame K</strong>.
        </p>
        <p>
          Additives are then considered alongside the rest of the product rather than used as a
          standalone verdict. The live{" "}
          <Link to="/methodology" className={a}>Sláinte methodology</Link> weights food scores
          as follows, then applies published category rules and guardrails after the calculation.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
          {scoreParts.map(([label, value, fill]) => (
            <article key={label} className="rounded-[2rem] border border-border bg-card p-6">
              <p className="text-4xl font-extrabold tabular-nums text-primary">{Math.round(value * 100)}%</p>
              <h3 className="mt-2 text-lg font-extrabold text-primary">{label}</h3>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                <div className={`h-full rounded-full ${fill}`} style={{ width: `${value * 100}%` }} />
              </div>
            </article>
          ))}
        </Reveal>
        <div className="mx-auto mt-6 max-w-3xl">
          <Pull>Sláinte does not score a food by counting how many E numbers appear on the label.</Pull>
        </div>
      </Section>

      <ArticleImage
        src={scan}
        alt="Illustration of a phone scanning a snack packet barcode with three coloured information cards appearing beside it"
        caption="The additive is one part of the result, alongside nutrition and processing."
        ratio="aspect-[16/9]"
      />

      <ArticleFaq items={faqs} />

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
            10 food additives explained
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {grid.map(([code, name, fn], i) => (
              <article key={code} className="rounded-[2rem] border border-border bg-card p-5 text-center">
                <p className={`mx-auto inline-block rounded-full px-3 py-1 text-sm font-extrabold ${tones[i % 3]}`}>{code}</p>
                <p className="mt-3 font-extrabold leading-tight text-primary">{name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{fn}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm font-bold text-muted-foreground">
            Understand the ingredient. Then look at the whole product.
          </p>
        </Reveal>
      </Section>

      <Takeaways
        items={[
          "E numbers identify authorised food additives. They are not danger ratings.",
          "A higher E number does not mean a more harmful additive.",
          "E300 is ascorbic acid, E322 lecithins, E330 citric acid, E415 xanthan gum and E440 pectins.",
          "E621 is MSG, E202 potassium sorbate, E250 sodium nitrite, E950 acesulfame K and E951 aspartame.",
          "Additives can perform very different technological functions.",
          "One additive does not determine whether an entire food is good or bad.",
          "Identify the ingredient, understand its role, then look at the whole product.",
        ]}
      />
    </PageShell>
  );
}
