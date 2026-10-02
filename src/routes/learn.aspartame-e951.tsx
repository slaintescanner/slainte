import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import hero from "@/assets/journal/aspartame-hero.jpg";

const headline = "Aspartame (E951): What It Is and What the Evidence Says";
const title = "Aspartame (E951): What It Is and Is It Safe? | Sláinte";
const description =
  "What is aspartame (E951), why is it used, and what does current evidence say about safety, cancer risk, ADI and Irish food labelling?";
const path = "/learn/aspartame-e951";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Aspartame (E951)", to: path },
];

const tones = [
  "bg-risk-free/10 text-risk-free",
  "bg-risk-low/15 text-risk-low",
  "bg-risk-moderate/10 text-risk-moderate",
];

const scoreParts = [
  ["Nutrition", SCORE_WEIGHTS.nutrition, "bg-risk-free"],
  ["Ingredients", SCORE_WEIGHTS.ingredients, "bg-risk-moderate"],
  ["Processing and quality", SCORE_WEIGHTS.quality, "bg-accent-foreground"],
] as const;

const faqs = [
  { q: "What is aspartame?", a: "Aspartame is an intense low-calorie sweetener used in authorised food categories. Its European food-additive number is E951." },
  { q: "Is aspartame safe?", a: "EFSA and JECFA maintain an Acceptable Daily Intake of up to 40 mg per kg of body weight per day for the general population. In September 2026, EFSA reconfirmed the existing aspartame ADI while assessing the related sweetener E962. People with phenylketonuria require different dietary management because aspartame is a source of phenylalanine." },
  { q: "Is aspartame carcinogenic?", a: "IARC classified aspartame as “possibly carcinogenic to humans”, Group 2B, in 2023 based on limited evidence. This is a hazard classification and does not estimate the probability of cancer at a particular exposure level. JECFA separately assessed dietary risk and retained the existing ADI." },
  { q: "What is E951?", a: "E951 is the European additive number for aspartame." },
  { q: "Why does aspartame say “contains a source of phenylalanine”?", a: "Aspartame contains phenylalanine. This information is particularly important for people with phenylketonuria, or PKU, who need to restrict phenylalanine." },
  { q: "How much aspartame is considered acceptable per day?", a: "The current ADI is 0–40 mg per kilogram of body weight per day for the general population. An ADI is a long-term safety benchmark, not a recommended amount to consume." },
  { q: "Is aspartame better than sugar?", a: "They have different properties. Replacing sugar with aspartame can substantially reduce sugar and energy in some foods or drinks, but that does not automatically determine the overall nutritional quality of the product." },
  { q: "Does Sláinte automatically mark products containing aspartame as bad?", a: "No. Sláinte considers sweeteners within its broader published scoring methodology. The current methodology does, however, cap artificially sweetened products at 74, preventing them from entering the Excellent band." },
];

export const Route = createFileRoute("/learn/aspartame-e951")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path, reviewed: "2026-10-02" }),
      faqJsonLd(faqs),
    ],
  }),
  component: AspartamePage,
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

function AspartamePage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="E951. Aspartame. Diet. Zero sugar."
        intro={
          <>
            <p>
              Aspartame is one of the most recognisable and most debated food additives in the
              world. You'll find it in some sugar-free and energy-reduced drinks, chewing gums,
              desserts and other sweetened products. You'll also find very different claims about
              it online.
            </p>
            <p>
              One person will tell you it is one of the most studied food additives available.
              Another will tell you that the World Health Organization classified it as a possible
              carcinogen. Both statements can be connected to real evidence, but without context
              they can leave shoppers more confused than informed.
            </p>
            <p>
              So what is aspartame, why is it used, what does <strong>E951</strong> mean, and what
              do European and international authorities actually say about it in 2026?
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of a zero-sugar drink can beside an ingredients label with Sweetener: Aspartame (E951) highlighted and a small stack of balanced stones"
        eager
        ratio="aspect-[40/21]"
      />

      <Prose title="What is aspartame?">
        <p>
          Aspartame is an intense, low-calorie sweetener. Its European additive number is{" "}
          <strong>E951</strong>. EFSA describes aspartame as approximately{" "}
          <strong>200 times sweeter than sugar</strong>. Because it is so sweet, relatively small
          quantities can provide the sweetness required in a food or drink.
        </p>
        <p>
          In Europe, aspartame is authorised for use in specified food categories, including
          products such as certain drinks, desserts, sweets, dairy products, chewing gum and
          tabletop sweeteners.
        </p>
        <p>
          So when you see <strong>Sweetener: aspartame</strong> or{" "}
          <strong>Sweetener: E951</strong>, you're looking at the same additive. More on how the
          system works in our guide to{" "}
          <Link to="/learn/e-numbers-ireland" className={a}>E numbers</Link>.
        </p>
      </Prose>

      <Flow steps={["E951", "Aspartame", "Sweetener"]} caption="Found in some zero-sugar drinks and chewing gums." />

      <Prose title="Why is aspartame used?" tone="card">
        <p>
          The main reason is straightforward: <strong>sweetness without needing the same quantity
          of sugar.</strong> Because aspartame is much sweeter than sugar, manufacturers can use a
          much smaller amount. That makes it useful when formulating certain:
        </p>
        <ul>
          <li>sugar-free products</li>
          <li>energy-reduced products</li>
          <li>diet drinks</li>
          <li>chewing gums</li>
          <li>desserts</li>
          <li>tabletop sweeteners</li>
        </ul>
        <p>
          That doesn't mean replacing sugar with aspartame automatically turns a food into a
          nutritious product. It tells you what changed in the formulation. A zero-sugar soft
          drink, for example, can contain considerably less sugar than its standard equivalent
          while still providing little fibre, protein or other nutritional value.
        </p>
        <Pull>What did the sweetener change about this particular product?</Pull>
        <p>
          For the wider comparison, see{" "}
          <Link to="/learn/artificial-sweeteners" className={a}>artificial sweeteners explained</Link>.
        </p>
      </Prose>

      <Flow
        steps={["Sugar-sweetened version", "Replace some or all sugar", "Aspartame / E951", "Lower-sugar formulation"]}
        caption="A change in formulation, not a health badge."
      />

      <Prose title="How does aspartame appear on an Irish food label?">
        <p>
          There are specific labelling rules. Food containing an authorised sweetener must
          generally carry <strong>with sweetener(s)</strong> near the name of the food. If the
          product contains both added sugar and a sweetener, the wording is generally{" "}
          <strong>with sugar(s) and sweetener(s)</strong>.
        </p>
        <p>
          Aspartame has an additional requirement because it is a source of{" "}
          <strong>phenylalanine</strong>. FSAI explains that where aspartame is listed only by its
          E number, the label must state <strong>contains aspartame (a source of
          phenylalanine)</strong>. Where it is listed by its specific name, the required wording
          is <strong>contains a source of phenylalanine</strong>.
        </p>
        <p>
          These statements are particularly important for people with phenylketonuria, or PKU.
          See also{" "}
          <Link to="/learn/ingredients-list-ireland" className={a}>how to read an ingredients list</Link>.
        </p>
      </Prose>

      <Pair
        items={[
          ["Listed as E number", "Sweetener: E951", "Label must state: contains aspartame (a source of phenylalanine).", "text-risk-moderate"],
          ["Listed by name", "Sweetener: aspartame", "Label must state: contains a source of phenylalanine.", "text-risk-free"],
        ]}
      />

      <Prose title="Why does phenylalanine matter?" tone="card">
        <p>
          Phenylalanine is an amino acid. For most people, the phenylalanine associated with
          aspartame does not create the same issue that it does for someone with{" "}
          <strong>phenylketonuria (PKU)</strong>. PKU is an inherited metabolic condition in which
          phenylalanine needs to be carefully controlled.
        </p>
        <p>
          EFSA specifically notes that the general Acceptable Daily Intake for aspartame does{" "}
          <strong>not</strong> apply to people with PKU because they require a diet restricted in
          phenylalanine. This is why the warning on the packet isn't optional decoration. It
          provides information needed by a specific group of consumers.
        </p>
      </Prose>

      <Flow steps={["Aspartame", "Source of phenylalanine", "Specific importance for PKU"]} />

      <Prose title="What is the Acceptable Daily Intake for aspartame?">
        <p>
          The current Acceptable Daily Intake, or <strong>ADI</strong>, for aspartame is{" "}
          <strong>0–40 mg per kilogram of body weight per day.</strong> An ADI is an estimate of
          the amount of a substance that can be consumed{" "}
          <strong>daily over a lifetime without presenting an appreciable health risk</strong>,
          based on the available evidence.
        </p>
        <p>
          It is not a recommended amount to consume. And it isn't the point at which one extra
          milligram suddenly causes harm. It's a long-term safety benchmark used in risk
          assessment.
        </p>
        <p>
          EFSA's 2013 full re-evaluation retained the 40 mg/kg body-weight ADI and concluded that
          estimated consumer exposure was below it. Importantly, that number is still current. In{" "}
          <strong>September 2026</strong>, EFSA reassessed newer evidence while evaluating the
          related sweetener E962, the salt of aspartame-acesulfame, and{" "}
          <strong>reconfirmed the existing 40 mg/kg body-weight ADI for aspartame</strong>.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-3xl rounded-[2rem] border border-border bg-card p-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-low">Aspartame ADI</p>
          <p className="mt-3 text-4xl font-extrabold tabular-nums text-primary sm:text-5xl">0–40 mg/kg</p>
          <p className="mt-1 text-lg font-bold text-muted-foreground">body weight per day</p>
          <p className="mt-5 text-sm font-bold text-muted-foreground">Long-term safety benchmark, not a recommended intake.</p>
        </Reveal>
      </Section>

      <Prose title="Has the safety assessment changed in 2026?" tone="card">
        <p>
          This is worth highlighting because the evidence has not simply been left untouched since
          2013. On <strong>10 September 2026</strong>, EFSA completed its re-evaluation of the salt
          of aspartame-acesulfame, E962. Because E962 separates into aspartame and acesulfame after
          ingestion, EFSA considered relevant new evidence relating to both components.
        </p>
        <p>
          EFSA reported <strong>no safety concerns at the currently reported uses and use
          levels</strong> for E951, E950 or E962. The existing aspartame ADI of{" "}
          <strong>40 mg/kg body weight per day</strong> was reconfirmed. EFSA did make
          recommendations around updating certain technical specifications, including limits for
          some contaminants in EU specifications.
        </p>
        <p>
          That's a useful example of how food-safety assessment works. A conclusion isn't
          necessarily reviewed once and never examined again. Evidence, specifications and exposure
          estimates can continue to be reassessed.
        </p>
      </Prose>

      <Flow
        steps={["2013: EFSA full aspartame assessment", "2023: JECFA and IARC reviews", "2026: EFSA E962 assessment, E951 ADI reconfirmed"]}
      />

      <Prose title="Didn't WHO say aspartame could cause cancer?">
        <p>
          This is where most of the confusion comes from. In July 2023, the{" "}
          <strong>International Agency for Research on Cancer</strong>, or IARC, classified
          aspartame as <strong>possibly carcinogenic to humans, Group 2B</strong>. IARC said there
          was <strong>limited evidence</strong> for carcinogenicity in humans.
        </p>
        <p>
          At the same time, the <strong>Joint FAO/WHO Expert Committee on Food Additives</strong>,
          or JECFA, completed its own assessment. JECFA concluded that the evidence did not provide
          sufficient reason to change the existing ADI and retained{" "}
          <strong>0–40 mg/kg body weight per day.</strong>
        </p>
        <p>Those findings can look contradictory. They're answering different questions.</p>
      </Prose>

      <Pair
        items={[
          ["IARC", "Hazard identification", "Could this agent have the potential to cause harm under some circumstances?", "text-risk-moderate"],
          ["JECFA", "Risk assessment", "How likely is harm at the level and conditions of exposure people actually experience?", "text-risk-free"],
        ]}
      />

      <Prose title="Hazard and risk are not the same thing" tone="card">
        <p>
          This distinction is essential. IARC's cancer classifications are{" "}
          <strong>hazard classifications</strong>. WHO itself explained that they reflect the
          strength of evidence that an agent can cause cancer, not the probability of developing
          cancer at a particular exposure. JECFA evaluates dietary exposure and risk.
        </p>
        <p>
          So <strong>IARC Group 2B</strong> does not mean aspartame has been shown to cause cancer
          at ordinary dietary exposure. It means IARC judged the evidence sufficient for its
          "possibly carcinogenic" hazard category, while describing the human evidence as limited.
          At the same time, JECFA retained its existing intake limit.
        </p>
        <p>This distinction is important well beyond aspartame.</p>
      </Prose>

      <Prose title="What does “possibly carcinogenic” actually mean?">
        <p>
          IARC uses several hazard categories. Group 2B means{" "}
          <strong>possibly carcinogenic to humans.</strong> The classification reflects the
          evidence available for a potential cancer hazard. It is not a ranking of how dangerous
          everyday exposure is, and it doesn't tell you how much exposure someone would need before
          risk changes.
        </p>
        <p>
          In its 2023 evaluation, IARC described the evidence for carcinogenicity in humans as{" "}
          <strong>limited</strong>. That's important context. The responsible interpretation isn't
          that WHO proved aspartame causes cancer. That isn't what happened. It's also not useful to
          pretend the IARC classification doesn't exist.
        </p>
        <Pull>
          IARC identified a possible hazard based on limited evidence, while JECFA separately
          assessed exposure and retained the established ADI.
        </Pull>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-3xl rounded-[2rem] border border-border bg-card p-8 text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-risk-moderate">IARC Group 2B</p>
          <p className="mt-3 text-3xl font-extrabold text-primary">Possibly carcinogenic</p>
          <p className="mt-4 text-base font-bold text-muted-foreground">
            Hazard classification ≠ estimate of risk at normal exposure
          </p>
        </Reveal>
      </Section>

      <Prose title="How much aspartame would reach the ADI?" tone="card">
        <p>
          The answer depends on body weight and the amount of aspartame in each product. Product
          formulations also differ, so there isn't one universal number of drinks that applies to
          everyone.
        </p>
        <p>
          WHO gave an illustrative example in 2023. For an adult weighing <strong>70 kg</strong>,
          WHO said that a can of diet soft drink containing around{" "}
          <strong>200–300 mg of aspartame</strong> would require consumption of{" "}
          <strong>more than roughly 9–14 cans per day</strong> to exceed the ADI, assuming no
          aspartame was being consumed from any other source.
        </p>
        <p>
          That example should not be interpreted as a suggestion to drink 9 cans every day. It's
          simply an illustration of how <strong>dose and exposure</strong> relate to the ADI. The
          actual aspartame content of a particular product can differ.
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-4 text-center sm:grid-cols-3">
          {[["70 kg", "Illustrative adult"], ["200–300 mg", "Aspartame per can (WHO example)"], ["9–14+ cans", "To exceed the ADI"]].map(([v, l], i) => (
            <div key={v} className={`rounded-[2rem] p-6 ${tones[i]}`}>
              <p className="text-3xl font-extrabold tabular-nums">{v}</p>
              <p className="mt-2 text-sm font-bold text-muted-foreground">{l}</p>
            </div>
          ))}
        </Reveal>
        <p className="mx-auto mt-5 max-w-2xl text-center text-sm font-bold text-muted-foreground">
          Illustrative only. Formulations vary and this is not a recommended intake.
        </p>
      </Section>

      <Prose title="Does that mean there is no reason to reduce sweeteners?">
        <p>
          No. Safety assessment and dietary strategy are different questions. A food additive can
          be authorised within established intake limits without being something you need to
          actively include in your diet.
        </p>
        <p>
          Likewise, reducing sugar using a sweetener can substantially alter the sugar and energy
          content of a product without automatically making that product nutritionally complete.
          So rather than asking only "aspartame: safe or unsafe?", it can be more useful to ask:
        </p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {["What did it replace?", "How much does the product contain?", "What does the rest of the product look like?"].map((q, i) => (
            <div key={q} className={`rounded-[2rem] p-6 text-center ${tones[i]}`}>
              <p className="text-lg font-extrabold leading-snug">{q}</p>
            </div>
          ))}
        </Reveal>
      </Section>

      <Prose title="Is aspartame better than sugar?" tone="card">
        <p>
          There isn't one universal answer. They're different ingredients. Replacing sugar with
          aspartame can allow a manufacturer to significantly reduce the amount of sugar and energy
          in certain products. That's a real nutritional difference.
        </p>
        <p>
          But it doesn't mean aspartame is nutritious. And it doesn't mean a sugar-free product is
          automatically a good overall choice.
        </p>
        <p>
          Imagine two drinks. One contains a substantial amount of sugar. The other contains
          virtually no sugar but uses aspartame. Their sugar and energy profiles may be very
          different. Neither fact tells you whether either drink provides fibre, protein or
          significant micronutrients. You need to define what you're comparing.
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
                ["Zero-sugar drink", "Virtually none", "Lower", "Aspartame / E951", "Read the label"],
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

      <Prose title="What about observational studies linking aspartame with disease?">
        <p>
          This is where study design matters. Observational research can identify associations
          between dietary exposure and health outcomes. Those studies can be important. But an
          association does not automatically establish that one ingredient caused the outcome.
          Researchers have to consider issues such as:
        </p>
        <ul>
          <li>other dietary differences</li>
          <li>lifestyle</li>
          <li>existing health conditions</li>
          <li>measurement error</li>
          <li>reverse causation</li>
          <li>other confounding factors</li>
        </ul>
        <p>
          This doesn't mean observational evidence should be dismissed. It means claims should
          match what the study design can actually establish. That's one reason regulatory
          assessments generally consider <strong>multiple types of evidence together</strong>,
          rather than drawing conclusions from a single study.
        </p>
      </Prose>

      <Flow
        steps={["Observed association", "Investigate confounding, exposure and design", "Wider evidence assessment"]}
      />

      <QuickSteps
        title="What this means when you're shopping"
        items={[
          { title: "Identify it", body: "Aspartame = E951." },
          { title: "Understand why it's there", body: "It's being used to provide sweetness." },
          { title: "Look at what changed", body: "Is the product lower in sugar than the alternative you're comparing it with?" },
          { title: "Read the rest of the nutrition", body: "Sugar, energy, saturated fat, salt, protein and fibre, where relevant to the food." },
          { title: "Read the ingredients in context", body: "Is aspartame one ingredient in an otherwise very different formulation?" },
          { title: "If you have PKU, the situation is different", body: "Products containing aspartame require phenylalanine labelling for this reason." },
        ]}
      />

      <Prose title="How Sláinte helps">
        <p>
          Sláinte is designed to make this interpretation easier without turning one ingredient
          into the whole verdict. If a label contains <strong>E951</strong>, Sláinte can identify
          it as <strong>aspartame</strong> and explain that it is a sweetener. The ingredient is
          then considered alongside the wider product.
        </p>
        <p>
          As of <strong>2 October 2026</strong>, the live{" "}
          <Link to="/methodology" className={a}>Sláinte methodology</Link> weights food scores as
          follows. It also applies a published guardrail that prevents artificially sweetened
          products from scoring above <strong>74</strong>, meaning they cannot enter the{" "}
          <strong>Excellent</strong> band.
        </p>
        <p>
          That is a Sláinte scoring decision. It should not be confused with an EFSA or WHO safety
          threshold. The point of the score is to consider the product across several dimensions
          rather than allowing one characteristic, whether positive or negative, to determine the
          entire result. See also{" "}
          <Link to="/learn/common-food-additives-ireland" className={a}>common food additives</Link>.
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
          <Pull>Sláinte's methodology is separate from regulatory safety assessment.</Pull>
        </div>
      </Section>

      <ArticleFaq items={faqs} />

      <Section tone="surface">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="text-5xl font-extrabold text-primary sm:text-6xl">E951 = Aspartame</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-4">
            {["Sweetener", "ADI 0–40 mg/kg/day", "Phenylalanine warning", "Hazard ≠ exposure risk"].map((t, i) => (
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
          "Aspartame is an intense sweetener. Its E number is E951.",
          "EFSA describes it as roughly 200 times sweeter than sugar.",
          "The current ADI is 0–40 mg/kg body weight/day, reconfirmed by EFSA in September 2026.",
          "People with PKU need to restrict phenylalanine, and foods containing aspartame carry extra labelling for this reason.",
          "IARC classified aspartame as possibly carcinogenic to humans, Group 2B, in 2023 based on limited evidence. That identifies a potential hazard, not cancer risk at ordinary dietary exposure.",
          "JECFA retained the existing ADI after its 2023 assessment.",
          "Sugar-free does not automatically mean nutritionally strong. One ingredient should not determine your view of the entire product.",
          "Sláinte identifies aspartame and considers it alongside nutrition, ingredients and processing.",
        ]}
      />
    </PageShell>
  );
}
