import type { ReactNode } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, DataTable, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import hero from "@/assets/journal/sodium-nitrite-hero.jpg";

const headline = "Why Is Sodium Nitrite (E250) Added to Bacon and Ham?";
const title = "Sodium Nitrite (E250): Why Is It Added to Meat? | Sláinte";
const description =
  "Why is sodium nitrite E250 added to bacon, ham and cured meat? Learn what it does, why it prevents dangerous bacterial growth and what the evidence says about nitrosamines.";
const path = "/learn/sodium-nitrite-e250";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Sodium Nitrite (E250)", to: path },
];

const tones = [
  "bg-risk-free/10 text-risk-free",
  "bg-risk-low/15 text-risk-low",
  "bg-risk-moderate/10 text-risk-moderate",
];

const faqs = [
  { q: "What is E250?", a: "E250 is the European food-additive number for sodium nitrite, a preservative commonly associated with cured meats." },
  { q: "Why is sodium nitrite added to bacon and ham?", a: "It helps control dangerous bacteria including Clostridium botulinum, contributes to cured colour and flavour and can help reduce rancidity during storage." },
  { q: "Is sodium nitrite safe?", a: "Sodium nitrite is authorised for specified food uses in the EU. EFSA established an ADI of 0.07 mg nitrite ion per kg body weight per day. Its use is subject to product-specific legal limits." },
  { q: "Does sodium nitrite cause cancer?", a: "Sodium nitrite is not itself a nitrosamine. However, nitrite can contribute to chemical reactions that form nitrosamines, some of which are genotoxic and carcinogenic. This is one reason EU use levels are tightly controlled and were recently reduced." },
  { q: "What is the difference between nitrate and nitrite?", a: "They are related compounds. Nitrite is the more directly active curing ingredient, while nitrate can be converted to nitrite before exerting a preservative effect." },
  { q: "Are nitrites banned in Ireland?", a: "No. E249 and E250 are authorised under EU food-additive rules for specified uses and amounts." },
  { q: "Is nitrite-free bacon automatically healthier?", a: "No. The absence of E250 only tells you one thing about the product. Salt, saturated fat, ingredients, processing and the overall diet still matter." },
  { q: "Can natural vegetable extracts contain nitrates or nitrites?", a: "Yes. If such ingredients are deliberately used to perform the preservative or colouring function of nitrate or nitrite, EU additive rules still need to be considered." },
];

export const Route = createFileRoute("/learn/sodium-nitrite-e250")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline, description, path, reviewed: "2026-10-06" }),
      faqJsonLd(faqs),
    ],
  }),
  component: NitritePage,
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

function Cards({ items, caption, cols = 2 }: { items: [string, string, string, string][]; caption?: string; cols?: 2 | 4 }) {
  return (
    <Section tone="surface">
      <Reveal className={`mx-auto grid gap-5 ${cols === 4 ? "max-w-5xl sm:grid-cols-2 lg:grid-cols-4" : "max-w-4xl sm:grid-cols-2"}`}>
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

function NitritePage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="E250. Sodium nitrite. Preservative."
        intro={
          <>
            <p>
              Look at the ingredients on bacon, ham or another cured meat and you may find{" "}
              <strong>Preservative: Sodium Nitrite</strong> or <strong>Preservative: E250</strong>.
              That can sound alarming if you only know nitrites from headlines about processed meat.
            </p>
            <p>
              But sodium nitrite isn't added simply to make meat look pink. It helps control dangerous
              bacteria, particularly <em>Clostridium botulinum</em>, while also giving cured meat its
              colour, flavour and shelf life. At the same time, nitrites need careful control because
              they can contribute to the formation of <strong>nitrosamines</strong>, some of which are
              carcinogenic.
            </p>
            <p>
              So the accurate story isn't "E250 is dangerous", and it isn't "E250 is irrelevant". Dose,
              processing, exposure and the reason it's being used all matter.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={hero}
        alt="Illustration of sliced cured ham and bacon on a wooden board beside an ingredients card highlighting Preservative: Sodium Nitrite (E250)"
        eager
        ratio="aspect-[40/21]"
      />

      <Prose title="What is sodium nitrite?">
        <p>
          Sodium nitrite is a food additive used mainly as a preservative. Its European additive
          number is <strong>E250</strong>, and it belongs to a small group of related nitrite and
          nitrate additives. In Ireland and across the EU, these can only be used under specified
          conditions, and they're mostly associated with cured meat. If the numbers are new to you,
          start with <Link to="/learn/e-numbers-ireland" className={a}>what E numbers are</Link>.
        </p>
      </Prose>

      <Cards
        cols={4}
        items={[
          ["E249", "Potassium nitrite", "A nitrite salt used in curing.", "text-muted-foreground"],
          ["E250", "Sodium nitrite", "The focus of this guide.", "text-risk-free"],
          ["E251", "Sodium nitrate", "Can be converted to nitrite.", "text-muted-foreground"],
          ["E252", "Potassium nitrate", "Can be converted to nitrite.", "text-muted-foreground"],
        ]}
      />

      <Prose title="Why is E250 added to meat?" tone="card">
        <h3>1. It helps stop dangerous bacterial growth</h3>
        <p>
          This is the most important one. Nitrite helps prevent the growth of{" "}
          <em>Clostridium botulinum</em>, a bacterium that can produce botulinum toxin, which causes
          botulism, a serious and potentially life-threatening illness. In cured meat, nitrite works
          alongside salt, acidity, temperature and processing conditions. So removing it isn't a
          simple ingredient swap: the new recipe still has to stay safe for its whole shelf life.
        </p>
        <h3>2. It creates the characteristic cured colour</h3>
        <p>Nitrite gives cured ham its familiar pink or reddish look. Without the curing reaction, meat looks quite different.</p>
        <h3>3. It contributes to cured-meat flavour</h3>
        <p>Part of what makes ham taste like ham, rather than roast pork, comes from the curing reaction.</p>
        <h3>4. It can slow deterioration</h3>
        <p>FSAI notes that nitrite can help reduce rancidity and off odours and flavours during storage.</p>
      </Prose>

      <Flow
        steps={["Controls C. botulinum", "Cured colour", "Cured flavour", "Limits rancidity"]}
        caption="Four jobs at once. Food safety is the one that matters most."
      />

      <Prose title="What is Clostridium botulinum?">
        <p>
          <em>Clostridium botulinum</em> is a bacterium capable of producing botulinum toxin. Botulism
          is rare but potentially severe. The bacterium forms spores that survive in the environment
          and, under the right conditions, can germinate and produce toxin.
        </p>
        <p>
          FSAI states that nitrite has a concentration-dependent antimicrobial effect and is
          particularly important in controlling the outgrowth of <em>C. botulinum</em> spores. That's
          why curing exists for more than shelf life or looks.
        </p>
        <Pull>Removing the preservative doesn't automatically make the food safer. The alternative has to work too.</Pull>
      </Prose>

      <Flow steps={["Cured meat", "Preservation controls", "Less chance for C. botulinum to grow"]} />

      <Prose title="What's the difference between nitrite and nitrate?" tone="card">
        <p>
          They're related, but not identical. Nitrite is the more directly active curing ingredient.
          Nitrate acts more like a reservoir: it can be converted to nitrite before it has its
          preservative effect. That's why labels may show either, depending on the food and the curing
          process. Similar names don't make them interchangeable.
        </p>
      </Prose>

      <DataTable
        headers={["Additive", "E number"]}
        rows={[
          ["Potassium nitrite", "E249"],
          ["Sodium nitrite", "E250"],
          ["Sodium nitrate", "E251"],
          ["Potassium nitrate", "E252"],
        ]}
      />

      <Prose title="Is sodium nitrite allowed in food in Ireland?">
        <p>
          Yes. Sodium nitrite is an authorised food additive in the EU, and Ireland applies the EU
          food-additive framework. That legislation sets:
        </p>
        <ul>
          <li>which foods can contain nitrites</li>
          <li>the conditions under which they can be used</li>
          <li>maximum permitted amounts</li>
          <li>purity requirements</li>
        </ul>
        <p>So E250 can't simply be added to any food at whatever amount a manufacturer chooses.</p>
      </Prose>

      <Flow steps={["Authorised additive", "Specific food uses", "Maximum levels", "Label declaration", "Official controls"]} />

      <Prose title="The EU recently tightened nitrite limits" tone="card">
        <p>
          The European Commission amended the rules for nitrites and nitrates through{" "}
          <strong>Regulation (EU) 2023/2108</strong>. For many meat categories, stricter maximum
          levels began applying from <strong>9 October 2025</strong>.
        </p>
        <p>
          The aim was to cut nitrite and nitrate use where possible while keeping their protection
          against dangerous bacteria. Too much nitrite is undesirable. Too little preservation in a
          product that depends on it creates a different food-safety problem. FSAI updated its
          official control guidance in January 2026 to reflect the revised limits.
        </p>
        <Pull>Use enough to do the safety job, and keep exposure and nitrosamine formation as low as reasonably possible.</Pull>
      </Prose>

      <Flow
        steps={["2017: EFSA re-evaluates nitrites", "2023: EU adopts tighter rules", "9 Oct 2025: lower limits apply", "2026: updated FSAI guidance"]}
      />

      <Prose title="What is the Acceptable Daily Intake for nitrite?">
        <p>
          EFSA set an Acceptable Daily Intake (ADI) for nitrite of{" "}
          <strong>0.07 mg of nitrite ion per kilogram of body weight per day</strong>. An ADI is an
          estimate of the amount that can be eaten daily over a lifetime without appreciable health
          risk. It isn't a target.
        </p>
        <p>
          For a hypothetical 70 kg adult: 70 × 0.07 mg = <strong>4.9 mg nitrite ion per day</strong>.
          That explains the unit. It doesn't mean anyone should eat 4.9 mg a day, and you can't turn it
          into a number of bacon rashers. An ingredients list tells you E250 is present, not how much
          remains in the product.
        </p>
      </Prose>

      <Flow steps={["Body weight", "× 0.07 mg/kg/day", "Safety benchmark, not a target"]} />

      <Prose title="So why are people concerned about nitrites?" tone="card">
        <p>
          The main issue isn't the word "nitrite" on a label. It's <strong>nitrosamines</strong>:
          compounds that can form under certain conditions when nitrites react with particular
          nitrogen-containing compounds. Some nitrosamines are genotoxic and carcinogenic, meaning
          they can damage DNA and cause cancer. That's why regulators try to keep their formation down.
        </p>
      </Prose>

      <Prose title="Is sodium nitrite itself a nitrosamine?">
        <p>
          No. <strong>Sodium nitrite is E250. Nitrosamines are different compounds.</strong> Nitrite
          can take part in reactions that lead to nitrosamines under certain conditions, so it acts as
          a precursor. It's wrong to call E250 a carcinogenic nitrosamine, and just as wrong to ignore
          the link entirely.
        </p>
      </Prose>

      <Flow
        steps={["Nitrite (E250)", "+ reacting compounds", "+ certain conditions", "Possible nitrosamines"]}
        caption="E250 is not itself a nitrosamine."
      />

      <Prose title="What does EFSA say about nitrosamines?" tone="card">
        <h3>EFSA's nitrite assessment (2017)</h3>
        <p>
          In its 2017 re-evaluation, EFSA concluded that nitrites and nitrates added to food at
          permitted levels were safe for consumers. It also judged the contribution to nitrosamine
          formation from authorised nitrite use to be of low concern at that time.
        </p>
        <h3>EFSA's nitrosamine assessment (2023)</h3>
        <p>
          In 2023, EFSA published a broader assessment of nitrosamines occurring in food. It concluded
          that dietary exposure to the carcinogenic nitrosamines it considered raised a health concern
          across all EU age groups, with meat and meat products the largest contributing food category.
        </p>
        <p>
          These findings don't contradict each other. One looked at nitrites used as additives; the
          other at overall nitrosamine exposure across food. The later evidence is one reason the EU
          moved to tighter nitrite and nitrate controls.
        </p>
      </Prose>

      <Cards
        items={[
          ["2017 question", "Are authorised nitrite additives safe at permitted levels?", "EFSA re-evaluation of E249 to E252.", "text-risk-free"],
          ["2023 question", "What's the risk from nitrosamines across food?", "EFSA opinion on N-nitrosamines in food.", "text-risk-moderate"],
        ]}
        caption="Different assessments, different questions."
      />

      <Prose title="Does sodium nitrite cause cancer?">
        <p>
          "Sodium nitrite causes cancer" is too simple. So is "there's nothing to think about". Sodium
          nitrite is an authorised preservative with a real food-safety role. Nitrites can also
          contribute to nitrosamine formation, and some nitrosamines are known genotoxic carcinogens.
          That's why EU regulation tries to:
        </p>
        <ul>
          <li>keep the microbiological safety benefits of nitrite</li>
          <li>reduce the amounts used where possible</li>
          <li>control residual levels</li>
          <li>minimise nitrosamine formation</li>
        </ul>
        <p>It's a risk-management problem, not something a one-line social media claim can settle.</p>
      </Prose>

      <Prose title="Why not simply ban E250?" tone="card">
        <p>
          Because it's doing something useful. A ban would remove one of the tools that control
          dangerous bacteria in certain cured foods. A product can use a different preservation method
          where that method is proven to work, but it has to keep the food safe for its whole shelf
          life. FSAI explicitly tells businesses removing nitrites or nitrates that they're still
          responsible for showing the new product is microbiologically safe.
        </p>
        <Pull>Fewer additives doesn't automatically mean safer food.</Pull>
      </Prose>

      <Cards
        items={[
          ["One side", "Minimise unnecessary nitrite exposure", "Lower limits, lower residues, less nitrosamine formation.", "text-risk-moderate"],
          ["Other side", "Keep cured meat microbiologically safe", "Control C. botulinum throughout shelf life.", "text-risk-free"],
        ]}
        caption="The balance point: the lowest effective, legally permitted use."
      />

      <Prose title="What about “nitrite-free” or “uncured” meat?">
        <p>
          It can be more complicated than the front of the pack suggests. Some products use
          ingredients naturally rich in nitrate or nitrite, such as certain vegetable-derived
          ingredients. FSAI states that ingredients used as nitrate or nitrite sources for preservation
          or colouring can't be used to get around food-additive rules. If their job in the finished
          food is effectively that of a preservative, the additive rules still matter.
        </p>
        <p>
          So "from celery" doesn't make nitrite chemically irrelevant, and "natural source" doesn't
          automatically mean lower risk. Vegetables aren't the problem; what matters is the job the
          ingredient is doing in the recipe.
        </p>
      </Prose>

      <Prose title="Does E250 keep meat pink?" tone="card">
        <p>
          Yes, it contributes to the pink colour of cured meats, which is why cured ham doesn't look
          like an ordinary cooked piece of pork. But calling E250 "just a colouring chemical" would be
          misleading. Its preservation and safety role matters more.
        </p>
      </Prose>

      <Prose title="How does E250 appear on an Irish food label?">
        <p>
          FSAI explains that additives are generally declared by their <strong>functional
          class</strong> plus the <strong>specific name or E number</strong>. So you might see{" "}
          <strong>Preservative: Sodium Nitrite</strong> or <strong>Preservative: E250</strong>. Both
          mean the same additive. Our guide to{" "}
          <Link to="/learn/ingredients-list-ireland" className={a}>reading an ingredients list</Link>{" "}
          covers the rest of the back of the pack.
        </p>
      </Prose>

      <Flow steps={["Preservative: Sodium Nitrite", "Preservative: E250"]} caption="Same additive, two valid ways to write it." />

      <Prose title="Is E250 only found in bacon?" tone="card">
        <p>No. Depending on the product and the legal conditions, nitrites can appear in:</p>
        <ul>
          <li>bacon</li>
          <li>ham</li>
          <li>certain cured sausages</li>
          <li>other cured meat products</li>
        </ul>
        <p>
          Permissions and maximum levels depend on the food category and production method. Not every
          bacon, ham or sausage contains E250, so check the ingredients list.
        </p>
      </Prose>

      <Prose title="Is “no nitrites” automatically healthier?">
        <p>
          Not necessarily. It tells you something about the recipe, not the whole nutritional picture.
          A cured meat without added nitrite can still be:
        </p>
        <ul>
          <li>high in salt</li>
          <li>high in saturated fat</li>
          <li>energy-dense</li>
          <li>heavily processed in other ways</li>
        </ul>
        <p>
          Read the whole product. For the wider picture, see{" "}
          <Link to="/learn/preservatives" className={a}>preservatives in food</Link> and{" "}
          <Link to="/learn/ultra-processed-foods-ireland" className={a}>spotting ultra-processed foods</Link>.
        </p>
      </Prose>

      <QuickSteps
        title="What this means when you're shopping"
        items={[
          { title: "Know what it is", body: "E250 = sodium nitrite." },
          { title: "Understand why it's there", body: "It's usually working as a preservative in cured food." },
          { title: "The E number isn't proof of danger", body: "It's an authorised additive with a real microbiological role." },
          { title: "The risk discussion isn't imaginary", body: "Nitrite can contribute to nitrosamine formation, which is why levels are tightly controlled." },
          { title: "Look at the rest of the product", body: "Salt, saturated fat, portion, how often you eat it and the full ingredient list." },
          { title: "Compare like with like", body: "Put two hams or two bacons side by side, not cured meat against an unrelated food." },
        ]}
      />

      <Prose title="How Sláinte helps">
        <p>
          Nobody should need to remember what E250 means while standing in a supermarket. When a product
          contains <strong>E250</strong>, Sláinte names it as <strong>sodium nitrite, a
          preservative</strong>, explains why it's used, and shows it alongside the product's salt,
          saturated fat and full ingredient list. That keeps one ingredient from becoming the whole
          verdict. For other numbers you'll meet, see{" "}
          <Link to="/learn/common-food-additives-ireland" className={a}>10 common food additives</Link>.
        </p>
        <div className="pt-2">
          <Button asChild className="h-12 rounded-full px-7 font-bold">
            <Link to="/scan">Scan a product</Link>
          </Button>
        </div>
      </Prose>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "E250 is sodium nitrite, mainly used as a preservative in cured meat.",
          "It helps stop dangerous bacteria, including Clostridium botulinum, and gives cured colour, flavour and storage stability.",
          "It's an authorised EU food additive. EFSA's ADI is 0.07 mg nitrite ion/kg body weight/day, a safety benchmark, not a target.",
          "Sodium nitrite is not itself a nitrosamine, but it can contribute to nitrosamine formation under certain conditions.",
          "EFSA's 2023 assessment found dietary nitrosamine exposure raised a health concern, with meat and meat products the largest contributor.",
          "The EU tightened nitrite and nitrate limits, with many revised limits applying from 9 October 2025.",
          "Removing nitrite isn't automatically safer if the alternative doesn't control dangerous bacteria. Seeing E250 calls for context, not panic.",
        ]}
      />
    </PageShell>
  );
}
