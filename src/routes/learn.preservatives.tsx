import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/preservatives-hero.jpg";
import methods from "@/assets/journal/preservatives-methods.jpg";
import scan from "@/assets/journal/preservatives-scan.jpg";

const headline = "Preservatives in Food: What They Do and Why They're Used";
const title = `${headline} | Sláinte`;
const description =
  "What food preservatives like E250 sodium nitrite, E202 potassium sorbate and E211 sodium benzoate do, how they are labelled in Ireland, and why one preservative never tells you the whole story.";
const path = "/learn/preservatives";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Preservatives in Food", to: path },
];

const four = [
  ["E202", "Potassium sorbate", "Part of the sorbate group, authorised for specified uses.", "bg-risk-free/10 text-risk-free"],
  ["E211", "Sodium benzoate", "Part of the benzoate group, authorised for specified uses.", "bg-risk-low/15 text-risk-low"],
  ["E250", "Sodium nitrite", "Used in certain cured meats, including to help inhibit C. botulinum.", "bg-risk-moderate/10 text-risk-moderate"],
  ["E220", "Sulphur dioxide", "Part of the sulphites group, with special allergen labelling rules.", "bg-risk-high/10 text-risk-high"],
] as const;

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "bg-risk-free", "Sugar, salt, saturated fat, protein and fibre."],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "bg-risk-moderate", "Individual ingredients and recognised additives, including preservatives."],
  ["Processing and quality", SCORE_WEIGHTS.quality, "bg-accent-foreground", "Processing signals and how complete the product information is."],
] as const;

const faqs = [
  { q: "What is a food preservative?", a: "A food preservative is an additive used to prolong the shelf life of food by protecting it against deterioration caused by microorganisms." },
  { q: "Are preservatives bad for you?", a: "\"Preservatives\" is a broad functional category containing different substances. EU-authorised preservatives are assessed and subject to specified conditions of use. The presence of a preservative alone doesn't determine the nutritional quality of the entire food." },
  { q: "What is E250?", a: "E250 is sodium nitrite. It is authorised for specified food uses, including certain cured meat products, and plays an important role in inhibiting microorganisms including Clostridium botulinum under appropriate curing conditions." },
  { q: "What is E202?", a: "E202 is potassium sorbate, an authorised food additive used as a preservative under specified conditions." },
  { q: "What is E211?", a: "E211 is sodium benzoate, an authorised food additive used as a preservative under specified conditions." },
  { q: "What are sulphites?", a: "Sulphites are a group of substances that can perform preservative functions. When sulphur dioxide and sulphites exceed the specified threshold in food, special allergen declaration requirements apply." },
  { q: "Does preservative-free mean healthier?", a: "Not automatically. A preservative-free claim tells you about the presence or use of preservatives, not the overall nutritional composition of the food." },
  { q: "Are preservatives the same as antioxidants?", a: "No. Preservatives protect against deterioration caused by microorganisms, while antioxidants protect against oxidation. Both can help extend shelf life but perform different functions." },
];

export const Route = createFileRoute("/learn/preservatives")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path: "/learn/preservatives", reviewed: "2026-09-29" }),
      faqJsonLd(faqs),
    ],
  }),
  component: PreservativesPage,
});

function Pull({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-3xl border border-border bg-surface px-6 py-5 text-lg font-extrabold leading-snug text-primary">
      {children}
    </p>
  );
}

function Flow({ steps, caption }: { steps: string[]; caption?: string }) {
  const tones = ["bg-risk-moderate/10 text-risk-moderate", "bg-risk-low/15 text-risk-low", "bg-risk-free/10 text-risk-free"];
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

function PreservativesPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="Preservative: E250. Preservative: E202. Preservative: sodium benzoate."
        intro={
          <>
            <p>
              Turn over a packaged food and you've probably seen something similar. For some
              people, the word preservative immediately sounds negative. But preservation itself
              isn't unusual. Humans have been trying to stop food spoiling for thousands of years
              through drying, salting, fermenting, cooling and smoking.
            </p>
            <p>
              Modern food preservatives are another way of helping protect certain foods. But
              they're not all the same. So what exactly is a preservative, why is it added, and
              should its presence change how you judge a product?
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of jam, sliced ham, juice and bread behind a large blank ingredients label"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="What is a food preservative?">
        <p>
          Under EU food-additive rules, preservatives are substances that help prolong the shelf
          life of foods by protecting them against deterioration caused by microorganisms, such as
          certain bacteria, yeasts and moulds.
        </p>
        <Pull>Help keep food from spoiling or becoming unsafe as quickly.</Pull>
        <p>
          But there isn't one substance called "preservative". Preservative describes a{" "}
          <strong>function</strong>. Different preservatives are different substances with
          different permitted uses.
        </p>
      </Prose>

      <Flow steps={["Microorganisms", "Preservative", "Slower spoilage"]} />

      <Prose title="Why preserve food at all?">
        <p>
          Food changes over time. Microorganisms can grow, flavour can deteriorate and texture can
          change. Some microorganisms can present a food-safety risk. Depending on the food,
          manufacturers can use refrigeration, freezing, drying, heating, fermentation, salt,
          acidity or authorised preservatives. Often several hurdles work together rather than one
          method doing everything.
        </p>
        <Pull>Preservation isn't automatically unnecessary processing.</Pull>
        <p>
          For some foods, controlling microbial growth is an important part of keeping them safe
          and stable.
        </p>
      </Prose>

      <ArticleImage
        src={methods}
        alt="Seven ways to preserve food: a cool box, a freezer, drying herbs, a pot over a flame, a fermenting jar, salt and a small bottle"
        caption="There is more than one way to preserve food."
        ratio="aspect-[16/9]"
      />

      <Prose title="Preservatives and antioxidants aren't exactly the same thing">
        <p>You'll see both words on ingredient labels. They're separate functional categories.</p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
          <article className="rounded-[2rem] border border-border bg-card p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">Preservative</p>
            <p className="mt-3 text-2xl font-extrabold text-primary">Against microorganisms</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Example on a label: Preservative: E250.</p>
          </article>
          <article className="rounded-[2rem] border border-border bg-card p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-moderate">Antioxidant</p>
            <p className="mt-3 text-2xl font-extrabold text-primary">Against oxidation</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Such as fat turning rancid or colours changing. Example: Antioxidant: E300.</p>
          </article>
        </Reveal>
      </Section>

      <Prose title="How do preservatives appear on Irish food labels?">
        <p>
          Food additives used as ingredients must generally be listed by their functional class
          followed by their specific name or E number. For example,{" "}
          <strong>Preservative: sodium nitrite</strong> or <strong>Preservative: E250</strong>.
        </p>
        <p>
          The label tells you two things. <strong>Preservative</strong> tells you what the
          ingredient is doing. <strong>E250</strong> tells you which additive it is. Once you
          understand that system, a long ingredients list becomes much easier to decode.
        </p>
      </Prose>

      <Prose title="E250: Sodium nitrite" tone="card">
        <p>
          Sodium nitrite is one of the preservatives people most commonly hear about. It's
          authorised for specified uses including certain cured meat products.
        </p>
        <p>
          Importantly, it can help inhibit the growth of <strong>Clostridium botulinum</strong>,
          the bacterium associated with botulism. It also contributes to the characteristic colour
          and flavour of cured meat and can help reduce deterioration during storage. So sodium
          nitrite isn't present simply to make an ingredient list longer. It has a genuine
          technological and food-safety function. For the full story, read{" "}
          <Link to="/learn/sodium-nitrite-e250" className="font-bold text-primary underline">why sodium nitrite is added to bacon and ham</Link>.
        </p>
      </Prose>

      <Prose title="So why are nitrites controversial?">
        <p>
          Because there is another side to the chemistry. Nitrite can be involved in the formation
          of compounds called <strong>nitrosamines</strong>, and some nitrosamines are
          carcinogenic. That's why nitrite and nitrate use isn't treated casually. Their permitted
          uses and levels are regulated.
        </p>
        <p>
          EFSA's assessment of nitrites and nitrates added to food concluded that exposure from
          their authorised use as food additives was generally within established safe levels,
          while also identifying uncertainties and the need to consider other dietary sources. EU
          conditions governing their use have also been revised over time.
        </p>
        <p>
          So the accurate conclusion isn't "nitrites are harmless". Nor is it "any food containing
          E250 is dangerous". Nitrites have useful preservation functions <strong>and</strong>{" "}
          potential risks that are managed through restrictions, exposure assessment and
          regulation.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl items-center gap-4 text-center sm:grid-cols-3">
          <div className="rounded-[2rem] bg-risk-free/10 p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">Benefit</p>
            <p className="mt-2 text-xl font-extrabold text-primary">Microbial control</p>
          </div>
          <div className="rounded-[2rem] bg-risk-low/15 p-6">
            <p className="text-xl font-extrabold text-primary">Controlled use and regulation</p>
          </div>
          <div className="rounded-[2rem] bg-risk-high/10 p-6">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-high">Concern</p>
            <p className="mt-2 text-xl font-extrabold text-primary">Nitrosamine formation</p>
          </div>
        </Reveal>
      </Section>

      <Prose title="Why does E250 matter for botulism?">
        <p>
          Botulism is rare but potentially very serious. It's caused by toxins produced by
          Clostridium botulinum. In certain cured meat systems, nitrite works alongside other
          factors such as salt and acidity to inhibit the growth of the organism.
        </p>
        <p>
          That's why simply asking "can we remove this additive?" isn't always enough. The next
          question has to be: what function was it performing, and how will that function be
          replaced safely? Food formulation involves trade-offs.
        </p>
      </Prose>

      <Flow
        steps={["Nitrite + salt + pH + processing", "Control of C. botulinum"]}
        caption="In cured meat, several hurdles work together."
      />

      <Prose title="What about nitrates?">
        <p>
          You'll also encounter <strong>E251: sodium nitrate</strong> and{" "}
          <strong>E252: potassium nitrate</strong>. Nitrates and nitrites are related but not
          identical. Nitrate can be converted into nitrite, which then performs important
          functions during curing. Their authorised uses depend on the type of food and applicable
          conditions.
        </p>
        <p>This is another reason not to assume all preservatives work in exactly the same way. They don't.</p>
      </Prose>

      <Flow steps={["Nitrate (E251, E252)", "Nitrite (E249, E250)", "Curing role"]} />

      <Prose title="E202: Potassium sorbate">
        <p>
          Potassium sorbate belongs to the sorbate group of food additives and is authorised in
          the EU for specified food uses and conditions. Seeing E202 tells you something about how
          the product has been formulated. It does <strong>not</strong>, by itself, tell you
          whether the entire product has a good or poor nutritional profile. You still need the
          rest of the label.
        </p>
      </Prose>

      <Prose title="E211: Sodium benzoate">
        <p>
          E211 belongs to the benzoate group of authorised additives. The useful approach isn't
          "E211 = bad". It's "E211 identifies sodium benzoate, which is being used here for a
          permitted technological purpose". Then continue reading. What is the product? What else
          is in it? What does the nutrition table say? How often are you consuming it?
        </p>
        <Pull>One additive shouldn't replace the rest of the analysis.</Pull>
      </Prose>

      <Prose title="What about sulphites?" tone="card">
        <p>
          Sulphur dioxide and sulphites are particularly interesting because they also interact
          with allergen labelling rules. The group includes <strong>E220: sulphur dioxide</strong>,{" "}
          <strong>E221: sodium sulphite</strong>, <strong>E223: sodium metabisulphite</strong> and
          others.
        </p>
        <p>
          When sulphur dioxide or sulphites are present above <strong>10 mg/kg or 10 mg/litre
          expressed as SO₂</strong>, they must be declared in accordance with allergen-information
          requirements. Hiding them behind an E number isn't enough; their presence must be made
          clear. That matters for people who are sensitive to sulphites.
        </p>
      </Prose>

      <Prose title='Does "preservative-free" mean healthier?'>
        <p>
          Not necessarily. It tells you the product isn't using preservatives in the way covered by
          that claim. It doesn't tell you about sugar, salt, saturated fat, fibre, protein,
          calories or the rest of the ingredients.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <div className="grid gap-5 sm:grid-cols-2">
            <article className="rounded-[2rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-high">Product A: no preservatives</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <li>Very high sugar</li>
                <li>Low fibre</li>
              </ul>
            </article>
            <article className="rounded-[2rem] border border-border bg-card p-6">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-free">Product B: contains a preservative</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                <li>Lower sugar</li>
                <li>More fibre</li>
              </ul>
            </article>
          </div>
          <p className="mt-6 text-center text-lg font-extrabold text-accent-foreground">
            Which one is healthier? "No preservatives" isn't enough to answer.
          </p>
        </Reveal>
      </Section>

      <Prose title="Why don't all foods need preservatives?">
        <p>
          Because foods are different. A dry product may naturally make microbial growth
          difficult. A frozen product relies on low temperature. A canned food can be made
          shelf-stable through heat treatment and packaging. A fermented food may rely partly on
          acidity. Other foods may use preservatives. Composition, manufacturing, packaging and
          storage all matter.
        </p>
      </Prose>

      <Prose title="Does a longer shelf life automatically mean ultra-processed?">
        <p>
          No. Foods can last longer because of drying, freezing, fermentation, heat treatment,
          packaging, salt, acidity or preservatives. Processing classification and shelf life
          overlap in some cases, but they aren't the same thing, and one preservative is not
          enough on its own to tell you the degree of processing. Read more in our guide to{" "}
          <Link to="/learn/ultra-processed-foods-ireland" className="font-bold text-primary underline">
            ultra-processed foods
          </Link>
          .
        </p>
      </Prose>

      <Prose title="Are preservatives safe?" tone="card">
        <p>
          Food preservatives authorised in the EU fall under the EU food-additive safety and
          authorisation system. An additive can only be used where it is authorised and subject to
          specified conditions of use. Safety assessments consider the evidence for the individual
          substance and expected exposure.
        </p>
        <p>
          That's more accurate than saying "all preservatives are safe", and more accurate than
          "preservatives are toxic". The relevant unit of assessment is the{" "}
          <strong>individual additive, its use and exposure</strong>.
        </p>
      </Prose>

      <Prose title="Natural preservation isn't automatically better either">
        <p>
          Natural and artificial can become shortcuts for good and bad. Food science isn't that
          simple. Salt has been used for preservation for centuries, but adding more salt to
          everything wouldn't improve its nutritional profile. Likewise, an E number doesn't
          automatically make an additive harmful.
        </p>
        <p>
          The better questions are: what is the substance, why is it being used, how much is
          permitted, and what does the rest of the product look like?
        </p>
      </Prose>

      <Prose title="Don't judge a food from one preservative">
        <p>
          Knowing a product contains E202 tells you potassium sorbate is present. It doesn't tell
          you how much sugar or salt it contains, how much fibre or protein it provides, what the
          main ingredients are, or what portion you'll eat.
        </p>
        <Pull>One ingredient is information. It isn't the entire product.</Pull>
      </Prose>

      <Prose title="How Sláinte treats preservatives">
        <p>
          Sláinte doesn't apply one blanket judgement to every food containing a preservative. Our
          food methodology looks at three wider areas, so a preservative can be identified,
          explained and considered without pretending it determines the entire score.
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

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Four preservatives worth recognising</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {four.map(([code, name, body, tone]) => (
              <article key={code} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`inline-block rounded-full px-4 py-1.5 text-sm font-extrabold ${tone}`}>{code}</span>
                <h3 className="mt-4 text-xl font-extrabold text-primary">{name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-base font-bold text-muted-foreground">
            Different substances, different uses. Recognising the number is only the first step.
          </p>
        </Reveal>
      </Section>

      <QuickSteps
        title='What should you do when you see "preservative" on a label?'
        items={[
          { title: "Identify it", body: "Which preservative is it?" },
          { title: "Understand why it's there", body: "What function is it serving?" },
          { title: "Don't extrapolate from one ingredient", body: "A preservative doesn't tell you the entire nutritional profile." },
          { title: "Read the nutrition table", body: "Look at sugar, saturated fat, salt, fibre, protein and energy in context." },
          { title: "Compare similar products", body: "Could another product meet what you're looking for with a different overall formulation?" },
        ]}
      />

      <Prose title="Or scan it">
        <p>
          Nobody needs to memorise E202, E211, E220, E250 and hundreds of other additive numbers.
          Scan the barcode and Sláinte can identify a preservative and show it alongside the
          product's nutrition, ingredients, additives, processing information and overall Sláinte
          Score. The point isn't to make preservatives frightening. It's to make the ingredient
          list understandable.
        </p>
      </Prose>

      <ArticleImage
        src={scan}
        alt="A hand scanning the barcode on a packet of cured ham with a phone showing a result"
        ratio="aspect-[16/10]"
      />

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "Preservatives help protect food against deterioration caused by microorganisms.",
          '"Preservative" describes a function, not one single ingredient.',
          "E250 is sodium nitrite. E202 is potassium sorbate. E211 is sodium benzoate. E220 is sulphur dioxide.",
          "Nitrite has an important preservation role in certain cured meats, including helping inhibit Clostridium botulinum.",
          "Nitrites also require careful regulation because of concerns including nitrosamine formation.",
          "Authorised preservatives are subject to EU safety assessment and conditions of use.",
          '"Preservative-free" does not automatically mean healthier.',
          "One preservative doesn't determine the nutritional quality of the entire product.",
          "Understand the ingredient, then look at the whole food.",
        ]}
      />
    </PageShell>
  );
}
