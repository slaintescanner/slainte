import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Droplets, Flame, Fish, Wheat, FlaskConical, ShoppingBasket } from "lucide-react";
import { ArticleFaq, ArticleImage, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd, articleJsonLd, faqJsonLd } from "@/lib/seo";
import cover from "@/assets/journal/seed-oils-hero.jpg";

const headline = "Seed Oils: Are We Blaming the Wrong Thing?";
const title = "Are Seed Oils Bad for You? What the Evidence Actually Says | Sláinte";
const description =
  "Are seed oils really inflammatory or toxic? Learn what omega-6 fats do, what human studies show, what happens during heating and why the food around the oil matters.";
const path = "/learn/are-seed-oils-bad-for-you";

const faqs = [
  { q: "Are seed oils bad for you?", a: "Current human evidence does not support treating all seed oils as inherently harmful. The type of oil, amount, food context, cooking method and what the oil replaces all matter." },
  { q: "Do seed oils cause inflammation?", a: "Randomised controlled trials and meta-analysis have not found a consistent overall increase in common inflammatory markers when dietary linoleic acid is increased." },
  { q: "Is omega-6 bad for you?", a: "Linoleic acid, an omega-6 fat, is an essential fatty acid. The body needs it from food. The issue cannot be reduced to omega-6 being “bad”." },
  { q: "Is rapeseed oil a seed oil?", a: "Yes. Rapeseed oil comes from rapeseed. Irish healthy-eating guidance includes rapeseed oil among recommended unsaturated cooking-oil options used in small amounts." },
  { q: "Is sunflower oil unhealthy?", a: "The evidence does not support classifying sunflower oil as inherently unhealthy simply because it is a seed oil. Its use, amount, heating conditions and the overall food matter." },
  { q: "Do seed oils become toxic when heated?", a: "All oils can degrade with sufficient heat and time. Prolonged or repeated high-temperature heating increases oxidation and other degradation reactions. That is different from claiming ordinary home cooking with seed oils is inherently toxic." },
  { q: "Are seed oils extracted with hexane?", a: "Some vegetable-oil production can use hexane extraction. EU law permits specified uses and currently sets a maximum residue limit of 1 mg/kg in extracted fats and oils. EFSA is also actively re-evaluating technical hexane." },
  { q: "Is butter healthier than seed oil?", a: "Current WHO guidance supports replacing saturated fats such as those found in butter with unsaturated plant fats rather than the reverse." },
  { q: "Are seed oils ultra-processed?", a: "An oil can be refined, but NOVA classification applies to foods and formulations more broadly. The presence of a seed oil alone does not settle the classification or the nutritional quality of the finished product." },
];

const takeaways = [
  "“Seed oils” is an internet term, not one nutritional ingredient — rapeseed, sunflower, soy and corn oils have different fatty-acid profiles.",
  "Linoleic acid, the omega-6 fat at the centre of the debate, is an essential fatty acid the body cannot make itself.",
  "Human randomised trials have not found a consistent increase in inflammatory markers when linoleic acid intake rises.",
  "WHO guidance supports replacing saturated fat with polyunsaturated plant fats, not the reverse.",
  "Irish healthy-eating guidance lists rapeseed, olive, canola, sunflower and corn oils as options — in small amounts.",
  "Prolonged or repeated high-temperature frying genuinely degrades oil; ordinary home cooking is a different exposure.",
  "Hexane extraction is legally controlled in the EU with a 1 mg/kg residue limit, and EFSA is actively re-evaluating it.",
  "The food around the oil matters more than the oil's name: crisps and home-cooked vegetables are not the same food.",
  "Ask what the oil is replacing before deciding whether a swap is an improvement.",
];

const shoppingSteps = [
  { title: "Don't treat the name as a warning", body: "The presence of seed oil alone does not establish that a product is unhealthy." },
  { title: "Look at the whole food", body: "Check saturated fat, salt, sugars, fibre, protein, energy density, ingredients and portion." },
  { title: "Ask what kind of food it is", body: "A salad dressing and a deep-fried snack are different foods." },
  { title: "Consider how the oil was used", body: "Repeated high-temperature frying deserves different consideration from ordinary cooking." },
  { title: "Don't confuse omega-6 with inflammation", body: "Human randomised-trial evidence does not support the simple claim that more linoleic acid automatically raises inflammatory markers." },
  { title: "Think about replacement", body: "Replacing saturated animal fats with unsaturated plant oils is supported by current cardiovascular guidance." },
  { title: "Keep quantity in context", body: "All oils are energy-dense. Irish guidance recommends using them in small amounts." },
];

export const Route = createFileRoute("/learn/are-seed-oils-bad-for-you")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd([
        { label: "Home", to: "/" },
        { label: "Journal", to: "/media" },
        { label: "Seed Oils", to: path },
      ]),
      articleJsonLd({ headline, description, path, reviewed: "2026-10-08" }),
      faqJsonLd(faqs),
    ],
  }),
  component: SeedOilsPage,
});

const tones = ["bg-risk-free/10 text-risk-free", "bg-risk-low/15 text-risk-low", "bg-risk-moderate/10 text-risk-moderate"];

function Flow({ steps }: { steps: string[] }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
        {steps.map((step, i) => (
          <div key={step} className="flex min-w-0 max-w-full items-center gap-4 max-sm:flex-col">
            {i > 0 && <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground max-sm:rotate-90" aria-hidden />}
            <p className={`max-w-full rounded-3xl px-6 py-5 text-center text-lg font-bold ${tones[i % tones.length]}`}>{step}</p>
          </div>
        ))}
      </Reveal>
    </Section>
  );
}

const icons = [Droplets, Flame, Fish, Wheat, FlaskConical, ShoppingBasket];

function Features({ items, caption }: { items: [string, string][]; caption?: string }) {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        {items.map(([title, body], i) => {
          const Icon = icons[i % icons.length] ?? Droplets;
          return (
            <article key={title} className="rounded-3xl border border-border bg-card p-6">
              <Icon className={`mb-4 h-7 w-7 ${i % 2 === 0 ? "text-risk-free" : "text-risk-moderate"}`} aria-hidden />
              <h3 className="text-xl font-bold text-primary">{title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{body}</p>
            </article>
          );
        })}
        {caption && <p className="text-center text-sm font-bold text-primary sm:col-span-2">{caption}</p>}
      </Reveal>
    </Section>
  );
}

function ClaimCard() {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto max-w-3xl">
        <figure className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <p className="text-xs font-bold uppercase text-accent-foreground">Claim vs evidence</p>
          <div className="mt-6 space-y-5">
            <div className="rounded-2xl bg-risk-high/10 p-5">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-risk-high">The claim</p>
              <p className="mt-2 text-lg font-bold text-primary">More omega-6 automatically increases inflammation.</p>
            </div>
            <div className="rounded-2xl bg-risk-free/10 p-5">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-risk-free">Human trial evidence</p>
              <p className="mt-2 text-lg font-bold text-primary">No consistent overall increase in common inflammatory markers.</p>
            </div>
          </div>
          <figcaption className="mt-6 text-center text-base font-bold text-primary">
            Biochemical possibility ≠ demonstrated clinical effect.
          </figcaption>
        </figure>
      </Reveal>
    </Section>
  );
}

function IrishGuidanceCard() {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto max-w-3xl">
        <figure className="rounded-3xl border border-border bg-card p-6 sm:p-8">
          <p className="text-xs font-bold uppercase text-accent-foreground">Official Irish guidance</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {["Rapeseed", "Olive", "Sunflower", "Corn"].map((oil) => (
              <li key={oil} className="rounded-2xl bg-risk-free/10 px-5 py-4 text-lg font-bold text-risk-free">✓ {oil}</li>
            ))}
          </ul>
          <figcaption className="mt-6 text-center text-lg font-bold text-primary">Use small amounts</figcaption>
        </figure>
      </Reveal>
    </Section>
  );
}

function FoodContextCards() {
  const foods: [string, string][] = [
    ["Homemade vegetables", "A small amount of oil used to stir-fry vegetables."],
    ["Hummus", "Oil forming part of a food containing chickpeas and other ingredients."],
    ["Crisps", "Oil used in an energy-dense salty snack."],
    ["Biscuits", "Oil combined with refined flour, sugar and other ingredients."],
    ["Deep-fried takeaway food", "Oil exposed to high frying temperatures and potentially repeated use."],
  ];
  return (
    <Section tone="surface">
      <Reveal className="mx-auto max-w-5xl">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {foods.map(([name, body]) => (
            <article key={name} className="rounded-3xl border border-border bg-card p-6 text-center">
              <Droplets className="mx-auto mb-4 h-7 w-7 text-risk-low" aria-hidden />
              <h3 className="text-lg font-bold text-primary">{name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 text-center text-lg font-bold text-primary">Same oil category. Different food.</p>
      </Reveal>
    </Section>
  );
}

function HeatingPanels() {
  return (
    <Section tone="surface">
      <Reveal className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
        <article className="rounded-3xl border border-border bg-card p-6">
          <h3 className="text-xl font-bold text-risk-free">Normal home use</h3>
          <p className="mt-4 text-lg font-bold text-primary">Fresh oil → cook → eat</p>
        </article>
        <article className="rounded-3xl border border-border bg-card p-6">
          <h3 className="text-xl font-bold text-risk-moderate">Repeated commercial-style heating</h3>
          <p className="mt-4 text-lg font-bold text-primary">Heat → cool → reheat → prolonged frying → degradation increases</p>
        </article>
        <p className="text-center text-lg font-bold text-primary sm:col-span-2">These are not the same exposure.</p>
      </Reveal>
    </Section>
  );
}

function SeedOilsPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1={headline}
        lead="Same ingredient category. Very different food context."
        intro={
          <>
            <p>Seed oils have somehow become one of the most controversial ingredients in food. Sunflower oil. Rapeseed oil. Soybean oil. Corn oil.</p>
            <p>You will hear that they are <strong>inflammatory</strong>, <strong>toxic</strong>, <strong>destroying our metabolism</strong>, or even <strong>the real reason ultra-processed food is unhealthy</strong>. That is a much stronger claim than the human evidence currently supports.</p>
            <p>It also misses an obvious problem. Seed oils are found in everything from a spoonful of rapeseed oil used to cook vegetables to crisps, biscuits, deep-fried takeaway food and heavily formulated snacks. Those foods are not nutritionally identical just because some contain oil from a seed.</p>
            <p>So the useful question is not <strong>“Seed oil: good or bad?”</strong> It is: <strong>which oil, how is it being used, what is it replacing and what does the rest of the food look like?</strong></p>
          </>
        }
        className="pb-8 sm:pb-10"
      />
      <ArticleImage
        src={cover}
        alt="Painted editorial illustration of a bottle of golden cooking oil between a pan of home-cooked vegetables and a tray of deep-fried snack food"
        eager
        ratio="aspect-[16/9]"
      />

      <Prose title="What are seed oils?">
        <p>“Seed oils” is a convenient internet term. It is not one single nutritional ingredient.</p>
        <p>Common examples include oils produced from:</p>
        <ul>
          <li>rapeseed</li>
          <li>sunflower seeds</li>
          <li>soybeans</li>
          <li>corn</li>
          <li>safflower</li>
          <li>grapeseed</li>
          <li>cottonseed</li>
          <li>sesame seeds</li>
        </ul>
        <p>Different oils contain different proportions of monounsaturated fat, polyunsaturated fat, saturated fat, omega-6 fatty acids and omega-3 fatty acids.</p>
        <p>Even two sunflower oils may differ because <strong>high-oleic sunflower oil</strong> has a different fatty-acid profile from conventional sunflower oil.</p>
        <p>Putting every oil made from a seed into one nutritional category already loses useful information.</p>
      </Prose>
      <Features
        items={[
          ["Rapeseed", "Higher in monounsaturated fat; included in Irish healthy-eating guidance."],
          ["Sunflower", "Conventional versions are richer in omega-6; high-oleic versions differ."],
          ["Soy", "Contains both omega-6 and some omega-3."],
          ["Corn", "Rich in omega-6 polyunsaturated fat."],
          ["Safflower", "Among the highest in linoleic acid."],
          ["Sesame", "Distinctive flavour; a different fatty-acid mix again."],
        ]}
        caption="Seed oils are not one oil."
      />

      <Prose title="Why did seed oils become controversial?" tone="card">
        <p>Most of the argument centres on <strong>omega-6 fat</strong>.</p>
        <p>Many seed oils contain substantial amounts of an omega-6 polyunsaturated fatty acid called <strong>linoleic acid</strong>.</p>
        <p>Linoleic acid is not a toxin. It is an <strong>essential fatty acid</strong>, meaning the human body cannot make enough of it and it must come from the diet. Irish healthy-eating guidance recognises linoleic acid as one of the essential fatty acids.</p>
        <p>The controversy comes from what happens after linoleic acid enters the body. Some of it can ultimately contribute to pathways involving arachidonic acid and signalling molecules associated with inflammation.</p>
        <p>That biochemical pathway is real. The leap is assuming that <strong>eating more linoleic acid therefore causes chronic inflammation in humans.</strong> That question has to be tested in people.</p>
      </Prose>

      <Prose title="Does omega-6 actually increase inflammation?">
        <p>This is one of the most repeated seed-oil claims. Human intervention evidence does not support the simple version of it.</p>
        <p>A systematic review of 15 randomised controlled trials found virtually no evidence that increasing dietary linoleic acid increased commonly measured inflammatory markers in healthy people.</p>
        <p>A later systematic review and meta-analysis included 30 randomised trials involving 1,377 participants. It found no significant overall increase in major inflammatory markers including CRP, TNF and IL-6 when linoleic acid intake increased.</p>
        <p>That does not prove that every quantity of every omega-6-rich oil in every situation is ideal. It does mean the common statement — <strong>“omega-6 seed oils cause inflammation”</strong> — is far too confident.</p>
      </Prose>
      <ClaimCard />

      <Prose title="Isn't omega-6 converted into inflammatory compounds?" tone="card">
        <p>Parts of the pathway can be. But human metabolism is not a single-arrow diagram.</p>
        <p>The body tightly regulates fatty-acid metabolism, and consuming more linoleic acid does not simply translate into a proportional increase in chronic systemic inflammation.</p>
        <p>This is a recurring problem in online nutrition arguments: a plausible biochemical mechanism is treated as if it already proves a real-world health outcome.</p>
        <p>Mechanisms matter. Human outcomes matter more.</p>
      </Prose>

      <Prose title="What about the omega-6 to omega-3 ratio?">
        <p>You will often hear that the modern diet has <strong>too much omega-6 relative to omega-3.</strong></p>
        <p>There is a useful idea buried inside that argument: many people could benefit from eating more sources of omega-3 fats.</p>
        <p>That does not automatically mean the solution is to aggressively remove linoleic acid. The evidence base generally focuses more usefully on whether people are getting enough of the relevant fatty acids and what fats are replacing one another.</p>
        <p>Increasing oily fish, nuts, seeds and other omega-3 sources can make sense without treating sunflower oil as a poison.</p>
      </Prose>

      <Prose title="What happens when saturated fat is replaced with polyunsaturated fat?" tone="card">
        <p>This is one of the most important pieces of context missing from seed-oil debates. Foods do not exist in a nutritional vacuum. If you remove one fat, something usually replaces it.</p>
        <p>WHO's current guidance recommends replacing saturated fat with polyunsaturated fats from plant sources, monounsaturated fats from plant sources, or suitable high-fibre carbohydrate foods rather than treating all fats as equal.</p>
        <p>The evidence informing WHO's recommendation found that replacing saturated fat with polyunsaturated fat reduces LDL cholesterol, with WHO describing the recommendation to replace saturated fat with plant-source PUFA as strong. Its evidence review also reports that replacing 5% of energy from saturated fat with linoleic acid was associated with lower coronary heart disease risk in large cohort analyses.</p>
        <p>So asking <strong>“is sunflower oil healthy?”</strong> is often less informative than asking <strong>“what is it replacing?”</strong> Replacing some butter or lard with an unsaturated plant oil is a different nutritional comparison from adding more oil to an already energy-dense diet.</p>
      </Prose>

      <Prose title="What does Irish healthy-eating guidance say?">
        <p>Ireland's official guidance does not tell people to eliminate seed oils.</p>
        <p>Healthy Ireland's Food Pyramid recommends using fats and oils in small amounts and specifically lists rapeseed oil, olive oil, canola oil, sunflower oil and corn oil as options.</p>
        <p>The HSE similarly recommends replacing some saturated fats with unsaturated fats and includes rapeseed, olive, canola, sunflower and corn oils among its examples.</p>
        <p>That does not mean unlimited oil is recommended. Oils are energy-dense. The Irish guidance is essentially: <strong>choose unsaturated fats more often, but use them in modest amounts.</strong></p>
      </Prose>
      <IrishGuidanceCard />

      <Prose title="So are seed oils good for your heart?" tone="card">
        <p>Again, context matters.</p>
        <p>WHO recommends replacing saturated fats with unsaturated plant fats in part because of cardiovascular evidence. The American Heart Association likewise supports omega-6 polyunsaturated fats and rejects the blanket idea that seed oils should be avoided because they are inherently inflammatory.</p>
        <p>That does not turn a packet of deep-fried crisps into a heart-health food because sunflower oil appears in the ingredients. It means the oil itself should not automatically receive the blame for everything about the food containing it.</p>
      </Prose>

      <Prose title="The food around the seed oil matters">
        <p>This is probably the most useful point in the whole article.</p>
        <p>Take sunflower oil. It could appear in homemade stir-fried vegetables, hummus, crisps, biscuits or deep-fried takeaway food. All five examples contain oil. They do not have the same nutritional profile.</p>
        <p>If someone finds that people eating lots of ultra-processed fried food have worse health outcomes, that does not automatically prove <strong>the seed oil caused the outcome.</strong> This is exactly why ingredient-level conclusions need caution.</p>
        <p><Link to="/learn/ultra-processed-foods-ireland" className="font-bold text-primary underline">Ultra-Processed Foods: What the Evidence Actually Shows</Link>.</p>
      </Prose>
      <FoodContextCards />

      <Prose title="What about heating seed oils?" tone="card">
        <p>This is where the criticism has more legitimate chemistry behind it.</p>
        <p>Unsaturated fats can oxidise. Heat accelerates oxidation. During prolonged or repeated high-temperature frying, oils can undergo oxidation, polymerisation, loss of some unsaturated fatty acids and formation of various degradation products.</p>
        <p>A recent review of vegetable oils used for frying describes thermoxidation and polymerisation as major degradation pathways and notes that oil composition influences how an oil behaves during frying. A 2026 laboratory study also found substantial compositional changes and oxidation products when seed oils were subjected to prolonged heating at very high temperatures.</p>
        <p>That is real. But there is an important distinction between <strong>using a fresh oil once to cook dinner</strong> and <strong>repeatedly heating the same oil at frying temperatures for long periods.</strong> Those should not be presented as the same exposure.</p>
      </Prose>

      <Prose title="Is normal home cooking with sunflower or rapeseed oil unsafe?">
        <p>The available evidence does not justify telling people that ordinary household use of these oils is inherently toxic. Ireland's own healthy-eating guidance includes rapeseed and sunflower oil as cooking options.</p>
        <p>A more sensible rule is:</p>
        <ul>
          <li>avoid unnecessarily overheating oil</li>
          <li>do not repeatedly reuse badly degraded frying oil</li>
          <li>store oils appropriately</li>
          <li>use an oil suited to the cooking method</li>
          <li>remember that amount still matters</li>
        </ul>
        <p>The internet version — <strong>never heat seed oils</strong> — is too simplistic.</p>
      </Prose>

      <Prose title="Is repeatedly heated oil different?" tone="card">
        <p>Yes. Repeated frying is a different question from ordinary cooking.</p>
        <p>Research shows that repeated or prolonged high-temperature heating changes vegetable-oil composition and increases oxidation and degradation.</p>
        <p>This is one reason a takeaway fryer that has been running oil through repeated heating cycles should not be used as evidence for what happens when you add a teaspoon of rapeseed oil to a pan at home.</p>
      </Prose>
      <HeatingPanels />

      <Prose title="What about the claim that seed oils oxidise inside your body?">
        <p>Oxidation chemistry is real. But the statement <strong>“seed oils oxidise inside you and poison your cells”</strong> is not a clinically useful description of eating food.</p>
        <p>The human body has metabolic pathways, antioxidant systems, repair systems and regulated lipid transport.</p>
        <p>Health outcomes need to be assessed using human evidence rather than extrapolated directly from what happens to isolated oil under extreme laboratory heating conditions. That distinction applies to many online nutrition claims.</p>
      </Prose>

      <Prose title="Aren't seed oils highly processed?" tone="card">
        <p>Many commercial oils are refined. Typical industrial production can involve steps such as crushing, extraction, refining and deodorisation. Some oils are instead cold-pressed or mechanically extracted.</p>
        <p>Processing is worth understanding. But <strong>processed</strong> does not automatically mean <strong>harmful.</strong></p>
        <p>The relevant questions are what the process changes, what residues remain and what the final evidence says about exposure.</p>
      </Prose>

      <Prose title="What about hexane?">
        <p>This is one of the more legitimate questions hidden inside the seed-oil debate.</p>
        <p>Hexane can be used as an extraction solvent during production of some vegetable oils. In the EU, hexane is authorised for specified extraction uses, including production or fractionation of fats and oils. EU legislation currently sets a maximum residue limit of <strong>1 mg/kg</strong> in the extracted fat or oil.</p>
        <p>However, the story does not stop there. EFSA concluded in 2024 that the safety of technical hexane as an extraction solvent should be re-evaluated. A formal reassessment is now underway, including work to better understand technical hexane composition, impurities, real food residues, exposure and toxicology. EFSA held a stakeholder meeting on the assessment in March 2026, and the reassessment remains ongoing.</p>
        <p>So the responsible wording is not <strong>“hexane makes seed oils toxic.”</strong> And it is not <strong>“hexane is irrelevant and completely settled.”</strong> The accurate current position is: <strong>hexane is legally controlled as an extraction solvent in the EU, with residue limits, and EFSA is actively re-evaluating its safety.</strong> That is worth following.</p>
      </Prose>
      <Flow steps={["Some oils", "Extraction solvent may be used", "Solvent largely removed", "EU residue limit", "EFSA reassessment underway"]} />

      <Prose title="Does refining create trans fat?" tone="card">
        <p>Do not confuse refined seed oil with the old process of <strong>partial hydrogenation</strong>.</p>
        <p>Industrially produced trans fats were historically associated heavily with partially hydrogenated oils. They are a separate issue.</p>
        <p>Very high-temperature processing and frying can cause some fatty-acid isomerisation, but that does not mean a modern bottle of sunflower or rapeseed oil is equivalent to an old partially hydrogenated shortening.</p>
        <p>WHO strongly recommends avoiding industrially produced trans fat and supports replacing saturated and trans fat with healthier unsaturated fats.</p>
      </Prose>

      <Prose title="Are seed oils the reason ultra-processed food is bad?">
        <p>We do not have evidence that lets us reduce the entire ultra-processed-food question to seed oils.</p>
        <p>Foods high in ultra-processed ingredients may differ in energy density, fibre, salt, sugar, texture, eating rate, protein, food structure, portion size, palatability, additives and overall dietary displacement.</p>
        <p>Seed oil can be one component. Calling it <strong>the cause</strong> goes beyond what the evidence demonstrates.</p>
        <p><Link to="/learn/ultra-processed-foods-ireland" className="font-bold text-primary underline">Ultra-Processed Foods: What the Evidence Actually Shows</Link>.</p>
      </Prose>

      <Prose title="What about crisps cooked in sunflower oil?" tone="card">
        <p>This is a useful Sláinte example.</p>
        <p>If a packet of crisps contains <strong>potatoes, sunflower oil, salt</strong>, the ingredients list is relatively short. That does not automatically make the crisps nutritionally equivalent to boiled potatoes.</p>
        <p>The frying process changes energy density, fat content and water content. Salt also matters.</p>
        <p>The useful analysis is therefore not <strong>“sunflower oil = bad”</strong> but <strong>“what has the complete product become?”</strong></p>
        <p><Link to="/learn/ingredients-list-ireland" className="font-bold text-primary underline">How to Read an Ingredients List</Link>.</p>
      </Prose>

      <Prose title="Rapeseed oil is a seed oil too">
        <p>This is worth highlighting in Ireland.</p>
        <p>Rapeseed oil is one of the cooking oils specifically included in Irish healthy-eating guidance. It is also, literally, an oil produced from a seed.</p>
        <p>So when someone says <strong>“avoid all seed oils”</strong>, they are making a much broader claim than they may realise.</p>
        <p>“Seed oil” itself tells you the source. It does not tell you the complete fatty-acid profile, manufacturing process or health effect.</p>
      </Prose>

      <Prose title="Should you switch everything to olive oil?" tone="card">
        <p>Olive oil has a strong evidence base and can be an excellent choice. That does not mean every other plant oil needs to be banned from the kitchen.</p>
        <p>Taste matters. Cooking method matters. Price matters. Availability matters. The food you are cooking matters.</p>
        <p>A person using a teaspoon of rapeseed oil to cook vegetables is not creating an obvious health problem that needs to be “fixed” by internet nutrition rules.</p>
      </Prose>

      <Prose title="Seed oils vs butter">
        <p>This comparison is especially important.</p>
        <p>If someone stops using rapeseed oil and replaces it with butter, they have not simply <strong>removed a processed oil.</strong> They have changed the fatty-acid composition of the diet. Butter contains considerably more saturated fat.</p>
        <p>WHO's current guidance supports replacing saturated fat with unsaturated plant fats rather than moving in the opposite direction.</p>
        <p>So any advice to remove seed oils needs to answer: <strong>what are you replacing them with?</strong></p>
      </Prose>

      <QuickSteps title="What this means when you're shopping" items={shoppingSteps} />

      <Prose title="How Sláinte helps" tone="card">
        <p>Seed oils are exactly the kind of topic where one ingredient can dominate the conversation.</p>
        <p>Sláinte should not flag <strong>sunflower oil</strong> and stop. A useful product explanation asks:</p>
        <ul>
          <li>How much saturated fat does the food contain?</li>
          <li>Is it high in salt?</li>
          <li>Is there useful fibre or protein?</li>
          <li>Is this an everyday cooking ingredient or a deep-fried snack?</li>
          <li>What else is in the formulation?</li>
        </ul>
        <p>That gives you context instead of another ingredient blacklist.</p>
      </Prose>
      <Section>
        <Reveal className="mx-auto max-w-3xl text-center">
          <Button asChild className="h-14 rounded-full px-9 text-base font-bold">
            <Link to="/scan">Scan a product</Link>
          </Button>
        </Reveal>
      </Section>

      <ArticleFaq items={faqs} />
      <Takeaways items={takeaways} />
    </PageShell>
  );
}
