import { createFileRoute, Link } from "@tanstack/react-router";
import { ArticleFaq, ArticleImage, DataTable, Prose, QuickSteps, Takeaways } from "@/components/nura/article";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import { SCORE_WEIGHTS } from "@/services/score/thresholds";
import ultraProcessedHero from "@/assets/journal/ultra-processed-foods-ireland.jpg";
import scorePaths from "@/assets/journal/ultra-processed-score-paths.jpg";

const title = "Ultra-Processed Foods in Ireland: How to Spot Them | Sláinte";
const description =
  "Learn what ultra-processed food means, how the four NOVA groups work, and how to spot formulation signals on an Irish food label without treating every additive as harmful.";
const path = "/learn/ultra-processed-foods-ireland";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Ultra-Processed Foods in Ireland", to: path },
];

const novaGroups = [
  {
    number: "01",
    title: "Unprocessed or minimally processed",
    examples: "Fruit, vegetables, eggs, milk, plain oats, fresh meat and nuts.",
    body: "Foods that remain close to their original form. They may be washed, chilled, frozen or dried without substantially changing the food.",
    tone: "border-risk-free/40 bg-risk-free/10",
    numberTone: "text-risk-free",
  },
  {
    number: "02",
    title: "Processed culinary ingredients",
    examples: "Butter, oil, sugar and salt.",
    body: "Ingredients generally used to prepare other foods rather than eaten as a meal on their own.",
    tone: "border-risk-low/40 bg-risk-low/10",
    numberTone: "text-risk-low",
  },
  {
    number: "03",
    title: "Processed foods",
    examples: "Cheese, tinned vegetables with salt, simple bread and salted nuts.",
    body: "Foods commonly made by combining Group 1 foods with Group 2 ingredients, while the original food remains recognisable.",
    tone: "border-risk-moderate/40 bg-risk-moderate/10",
    numberTone: "text-risk-moderate",
  },
  {
    number: "04",
    title: "Ultra-processed foods",
    examples: "Soft drinks, packaged snacks, instant noodles, some cereals, protein bars, ready meals and flavoured yoghurts.",
    body: "Industrial formulations that may use food-derived substances and additives to create particular flavours, textures, colours, shelf lives or eating experiences.",
    tone: "border-risk-high/40 bg-risk-high/10",
    numberTone: "text-risk-high",
  },
];

const labelSignals = [
  {
    title: "Flavourings",
    body: "Used to create or strengthen flavours. They can signal a highly formulated product, but their presence does not automatically make it harmful.",
    tone: "bg-risk-free/10 text-risk-free",
  },
  {
    title: "Emulsifiers",
    body: "Help ingredients that would normally separate stay mixed in products such as sauces, ice cream, chocolate and baked goods.",
    tone: "bg-risk-low/10 text-risk-low",
  },
  {
    title: "Sweeteners",
    body: "Ingredients such as sucralose, aspartame and acesulfame K can appear instead of, or alongside, sugar in drinks and protein products.",
    tone: "bg-risk-moderate/10 text-risk-moderate",
  },
  {
    title: "Modified starches",
    body: "Starches altered to thicken a product, improve its texture or help it remain stable during manufacturing and storage.",
    tone: "bg-accent/20 text-accent-foreground",
  },
  {
    title: "Colours",
    body: "Used to change or restore appearance. Some come from familiar sources and others have E numbers, but colour alone does not define nutritional quality.",
    tone: "bg-risk-high/10 text-risk-high",
  },
];

const scoreParts = [
  {
    label: "Nutrition",
    value: SCORE_WEIGHTS.nutrition,
    body: "The declared nutritional profile, including sugar, salt, saturated fat, fibre and protein.",
    fill: "bg-risk-free",
  },
  {
    label: "Ingredients",
    value: SCORE_WEIGHTS.ingredients,
    body: "The ingredients themselves, including recognised additives and their individual concern levels.",
    fill: "bg-risk-moderate",
  },
  {
    label: "Processing and quality",
    value: SCORE_WEIGHTS.quality,
    body: "Processing signals and the quality and completeness of the product information.",
    fill: "bg-accent-foreground",
  },
];

const faqs = [
  {
    q: "What is an ultra-processed food?",
    a: "Ultra-processed foods are generally industrial formulations made using combinations of food-derived substances, ingredients and additives. The term is most commonly associated with Group 4 of the NOVA food classification system.",
  },
  {
    q: "Are all ultra-processed foods unhealthy?",
    a: "Ultra-processing and nutritional quality are not exactly the same thing. Foods within the ultra-processed category can have very different levels of sugar, salt, saturated fat, fibre and protein. Processing is useful information, but it should not necessarily be the only information considered.",
  },
  {
    q: "Does an E number mean a food is bad?",
    a: "No. An E number identifies an additive authorised for food use in the European Union. Different additives serve different purposes and should be considered individually rather than treating every E number as inherently harmful.",
  },
  {
    q: "Are protein bars ultra-processed?",
    a: "Many are, particularly those made using protein isolates or concentrates alongside sweeteners, flavourings, emulsifiers and other functional ingredients. Individual formulations vary, so check the actual product rather than assuming every protein bar is identical.",
  },
  {
    q: "Is bread ultra-processed?",
    a: "It depends on the bread. A relatively simple bread made from flour, water, yeast and salt may be processed without fitting the typical ultra-processed formulation. Other packaged breads can contain additional functional ingredients and additives.",
  },
  {
    q: "Is yoghurt ultra-processed?",
    a: "Plain yoghurt made primarily from milk and bacterial cultures is different from some heavily formulated flavoured products containing sweeteners, flavours, thickeners or other ingredients. Check the ingredient list rather than judging the entire category.",
  },
  {
    q: "Can I tell if food is ultra-processed from the front of the packet?",
    a: "Usually not reliably. Claims such as high protein, natural, low sugar or source of fibre describe specific characteristics, but not the entire formulation. Turn the pack around and inspect the ingredients and nutrition information.",
  },
  {
    q: "Can an ingredients list always reveal the manufacturing process?",
    a: "Not necessarily. A label does not always disclose enough about how a product was manufactured to classify it with complete confidence, so some products are genuinely ambiguous rather than clearly one NOVA group or another.",
  },
];

export const Route = createFileRoute("/learn/ultra-processed-foods-ireland")({
  head: () => ({
    ...pageHead({ title, description, path, type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({
        headline: "Ultra-Processed Foods in Ireland: How to Spot Them on a Food Label",
        description,
        path: "/learn/ultra-processed-foods-ireland", reviewed: "2026-10-05",
      }),
      faqJsonLd(faqs),
    ],
  }),
  component: UltraProcessedFoodsIrelandPage,
});

function UltraProcessedFoodsIrelandPage() {
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1="Ultra-Processed Foods in Ireland: How to Spot Them on a Food Label"
        lead="Processing is useful information. It is not a complete verdict on a food."
        intro={
          <>
            <p>
              Ultra-processed food is everywhere: breakfast cereals, protein bars, flavoured
              yoghurts, ready meals, crisps, sauces and soft drinks. Even foods marketed as high
              protein, natural or healthy can fit the definition.
            </p>
            <p>
              But ultra-processed does not simply mean unhealthy. It does not mean a product
              contains an E number, and it does not mean every packaged food should be avoided.
              The useful question is what makes a food ultra-processed and how that shows up on an
              Irish supermarket label.
            </p>
          </>
        }
        className="pb-8 sm:pb-10"
      />

      <ArticleImage
        src={ultraProcessedHero}
        alt="Illustration of a supermarket shelf with cereal, yoghurt, crisps, a drink and ready meal beside an enlarged ingredient label with formulation callouts"
        eager
        ratio="aspect-[16/10]"
      />

      <Prose title="What does ultra-processed actually mean?">
        <p>
          The term comes largely from the NOVA food classification system, which groups foods
          according to how they are processed. It is not simply a measure of how many ingredients
          are in a product.
        </p>
        <p>
          A food can be processed without being ultra-processed. Freezing vegetables is
          processing. Turning milk into cheese is processing. Canning beans is processing.
          Ultra-processed foods generally go further.
        </p>
        <p>
          They are often industrial formulations made using combinations of ingredients,
          substances derived from foods and additives that would not normally be used when
          preparing the same type of food in a kitchen. That can include protein isolates,
          modified starches, flavourings, colours, emulsifiers and some sweeteners.
        </p>
        <p><strong>The important word is formulation.</strong></p>
      </Prose>

      <Section tone="surface">
        <Reveal className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-accent-foreground/80">
              The NOVA system
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
              The four processing groups
            </h2>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {novaGroups.map((group) => (
              <article key={group.number} className={`rounded-[2rem] border p-6 sm:p-7 ${group.tone}`}>
                <p className={`text-4xl font-extrabold tabular-nums ${group.numberTone}`}>{group.number}</p>
                <h3 className="mt-3 text-xl font-extrabold leading-tight text-primary sm:text-2xl">
                  {group.title}
                </h3>
                <p className="mt-4 text-sm font-bold leading-relaxed text-primary sm:text-base">{group.examples}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{group.body}</p>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-7 max-w-3xl text-center text-sm leading-relaxed text-muted-foreground sm:text-base">
            Putting a food in Group 4 does not automatically tell you its nutritional quality.
            That distinction matters when two formulations have very different nutrition panels.
          </p>
        </Reveal>
      </Section>

      <Prose title="How can you spot ultra-processed food on a label?" tone="card">
        <p>
          There is no large ultra-processed box printed on the front. You have to inspect the
          ingredients. Imagine a cereal bar labelled: oats, glucose syrup, milk chocolate, sugar,
          vegetable oil, whey protein concentrate, humectant, emulsifier, flavouring and sweetener.
        </p>
        <p>
          The oats are not what make it ultra-processed, and neither is the wrapper. The overall
          formulation and the types of ingredients being used indicate a greater degree of
          industrial processing.
        </p>
      </Prose>

      <Section>
        <Reveal className="mx-auto max-w-5xl">
          <h2 className="text-center text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
            Five formulation signals worth noticing
          </h2>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {labelSignals.map((signal, index) => (
              <article key={signal.title} className="rounded-[2rem] border border-border bg-card p-6">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold ${signal.tone}`}>
                  {index + 1}
                </span>
                <h3 className="mt-5 text-xl font-extrabold text-primary">{signal.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{signal.body}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <Prose title="Does a long ingredient list mean a food is ultra-processed?" tone="surface">
        <p><strong>Not necessarily. This is one of the easiest mistakes to make.</strong></p>
        <p>
          A curry containing tomatoes, onions, chickpeas, garlic, ginger and ten different spices
          could have a very long ingredient list while being made almost entirely from ordinary
          foods. Meanwhile, a product with fewer ingredients could still contain substances
          characteristic of an ultra-processed formulation.
        </p>
        <p>Length is a clue. It is not a verdict. Look at what the ingredients actually are.</p>
      </Prose>

      <Prose title="Does an E number mean a food is ultra-processed?">
        <p><strong>No. This is particularly important.</strong></p>
        <p>
          An E number identifies an additive authorised for use under European food rules. Even
          familiar substances have E numbers. Vitamin C, or ascorbic acid, is E300. Curcumin, the
          yellow pigment associated with turmeric, is E100.
        </p>
        <p>
          Food additives sold in Ireland are regulated under EU rules. Permitted additives appear
          on an authorised list with conditions governing where and how they may be used. On an
          ingredient label, they generally appear by their function followed by a name or E number,
          such as <strong>preservative: sodium nitrite</strong> or <strong>preservative: E250</strong>.
        </p>
        <p>
          Seeing an E number should prompt, “What is it and why is it being used?” It should not
          automatically prompt, “This product is bad.”
        </p>
      </Prose>

      <Prose title="Are food additives safe?" tone="card">
        <p>
          Authorised food additives in the EU are assessed before they can be used under specified
          conditions. Safety assessments consider potential health effects and expected levels of
          exposure. Where appropriate, an acceptable daily intake can be established.
        </p>
        <p>
          That does not mean every additive should be treated identically. Different substances
          have different functions, evidence and usage limits. It means additive is too broad a
          category to use as a synonym for dangerous.
        </p>
        <p>
          Sláinte considers recognised ingredients individually rather than penalising a product
          simply because an E number appears on the label.
        </p>
      </Prose>

      <Prose title="So are ultra-processed foods bad for you?" tone="surface">
        <p>
          Ingredients such as <Link to="/learn/maltodextrin" className="font-bold text-primary underline">maltodextrin</Link>{" "}
          can help explain a food’s formulation, but one starch-derived carbohydrate does not
          replace assessment of the whole product.
        </p>
        <p>
          Research has found associations between diets high in ultra-processed foods and a number
          of poorer health outcomes. That does not mean every individual product classified as
          ultra-processed has the same nutritional profile.
        </p>
        <p>
          One Group 4 product could be high in sugar, salt and saturated fat while providing very
          little fibre or protein. Another could have a substantially different nutritional profile
          but still be considered ultra-processed because of the way it is formulated.
        </p>
        <p>
          Giving both foods exactly the same verdict because they share one processing category
          removes useful information. Processing matters. So do nutrition and ingredients. Looking
          at only one of them can be misleading.
        </p>
      </Prose>

      <Prose title="What does controlled trial evidence add?" tone="card">
        <p>
          Observational studies show associations, but a small number of controlled feeding trials
          have tried to test processing more directly. A widely discussed 2019 trial followed 20
          adults through periods eating ultra-processed and minimally processed diets matched for
          calories, sugar, fat, fibre and macronutrients. People ate more and gained weight during
          the ultra-processed phase, and the pattern reversed on the minimally processed diet. It is
          useful experimental evidence, but it was a small, short trial, so it does not show that
          every food classified as ultra-processed behaves the same way.
        </p>
        <p>
          A 2025 trial randomised 55 adults to guideline-aligned diets that differed mainly in
          processing level. Both diets led to weight loss, with a larger loss reported on the
          minimally processed diet. That adds to the evidence base without establishing that any
          single ingredient or industrial process is responsible for the difference.
        </p>
      </Prose>

      <DataTable
        caption="Different kinds of evidence answer different questions"
        headers={["Evidence", "Useful for", "Cannot alone prove"]}
        rows={[
          ["NOVA classification papers", "Grouping foods by how they are processed", "The health effect of every individual product"],
          ["Observational studies", "Spotting population-level associations", "That ultra-processed food itself caused every outcome"],
          ["Controlled trials", "Short-term causal effects under study conditions", "The lifetime effect of every ultra-processed food"],
        ]}
      />

      <Prose title="A protein bar is a good example">
        <p>
          The front of a typical protein bar might say <strong>20 g protein</strong>, <strong>low sugar</strong>
          and <strong>high fibre</strong>. Those statements can all be true.
        </p>
        <p>
          Turn the packet around and you may find milk protein, collagen hydrolysate, humectants,
          sweeteners, flavourings, emulsifiers and a chocolate coating. It is clearly a formulated
          product. But that does not automatically make it a worse choice than a chocolate bar
          containing much more sugar and considerably less protein.
        </p>
        <p>
          This is where a binary “ultra-processed equals bad” system begins to struggle. You need
          more information.
        </p>
      </Prose>

      <ArticleImage
        src={scorePaths}
        alt="Illustration of a product label splitting into nutrition, ingredients and processing paths before converging into a score on a phone"
        caption="Nutrition, ingredients and processing each reveal something different about the same product."
        ratio="aspect-[16/10]"
      />

      <Section tone="card">
        <Reveal className="mx-auto max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-accent-foreground/80">
              The Sláinte method
            </p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
              Processing is one part of the picture
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Sláinte does not score food on processing alone. The live scoring method considers
              three areas, so a simple ingredient list cannot hide poor nutrition and a formulated
              product is not treated as identical to every other formulated product.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {scoreParts.map((part) => (
              <article key={part.label} className="rounded-[2rem] border border-border bg-background p-6">
                <p className="text-4xl font-extrabold tabular-nums text-primary">
                  {Math.round(part.value * 100)}%
                </p>
                <h3 className="mt-2 text-xl font-extrabold text-primary">{part.label}</h3>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
                  <div className={`h-full rounded-full ${part.fill}`} style={{ width: `${part.value * 100}%` }} />
                </div>
                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{part.body}</p>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      <QuickSteps
        title="Three labels are better than one buzzword"
        items={[
          {
            title: "Read the nutrition table",
            body: "Compare per 100 g or 100 ml. Pay particular attention to sugar, saturated fat and salt, while considering fibre and protein.",
          },
          {
            title: "Read the ingredients",
            body: "Ingredients appear in descending order by weight. Start with the first few, then consider unfamiliar names in context.",
          },
          {
            title: "Notice the formulation",
            body: "Ask whether the product is mostly recognisable foods or depends heavily on isolates, flavours, sweeteners, colours and emulsifiers.",
          },
        ]}
      />

      <Prose title="The supermarket test">
        <p>
          Next time you shop, pick up two versions of the same type of product: two cereals, two
          protein bars, two yoghurts or two pasta sauces. Ignore the front of the packaging for a
          moment and turn them around.
        </p>
        <p>
          Compare the nutrition per 100 g. Read the first five ingredients. Look at the additives.
          Then ask which one you would choose if neither package had branding on the front.
        </p>
        <p>
          That is often a more useful comparison than judging a whole category. It is also the kind
          of work a responsible food scanner should help you do faster: use the number as a shortcut,
          but keep the explanation as the useful part.
        </p>
      </Prose>

      <ArticleFaq items={faqs} />

      <Takeaways
        items={[
          "Processed and ultra-processed do not mean the same thing.",
          "Ultra-processed usually describes how a food has been formulated, not simply whether it comes in packaging.",
          "A long ingredient list alone does not make something ultra-processed.",
          "An E number does not automatically mean an ingredient is dangerous.",
          "Two ultra-processed foods can have very different nutritional profiles.",
          "Nutrition, ingredients and processing are more useful when considered together.",
          "The front of the packet is marketing. The useful detail is usually on the back.",
        ]}
      />
    </PageShell>
  );
}