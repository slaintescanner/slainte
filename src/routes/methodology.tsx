import { createFileRoute } from "@tanstack/react-router";
import { BackLink, PageHero, PageShell } from "@/components/nura/page-shell";
import { z } from "zod";
import {
  CosmeticsMethodology,
  MethodologyClosing,
  MethodologyTabs,
  SupplementsMethodology,
} from "@/components/nura/methodology-tabs";
import { ArticleFaq, Prose } from "@/components/nura/article";
import { FullDetail, GoodVsBad, MethodologySummary, ScoreCapsChart } from "@/components/nura/methodology-visuals";
import { SCORE_CAPS } from "@/services/score/thresholds";
import { frootLoops } from "@/components/nura/methodology-examples";
import { ScoreAnatomy } from "@/components/nura/score-anatomy";
import { calculateFoodScore } from "@/services/score/foodScore";
import type { Product } from "@/services/products/types";
import { pageHead } from "@/lib/seo";
import journalMethod from "@/assets/methodology/food-hero.jpg";
import oatsImage from "@/assets/flahavans-oats.jpg.asset.json";

const title = "Sláinte Score Methodology | How Food, Cosmetics and Supplements Are Scored";
const description =
  "How the Sláinte Score works for food, cosmetics and supplements: what each one is scored on, the exact weights and caps, and worked examples from real labels.";
const _crumbs = [
  { label: "Home", to: "/" },
  { label: "Journal", to: "/media" },
  { label: "Methodology", to: "/methodology" },
];

const exampleProduct: Product = {
  id: "methodology-flahavans-oats",
  barcode: "5099801003315",
  name: "Organic Porridge Oats",
  brand: "Flahavan's",
  category: "breakfast_cereal",
  ingredientsText: "100% Organic Wholegrain Rolled Oats",
  additives: [],
  novaGroup: 1,
  nutriments: {
    energyKcal100g: 370,
    sugars100g: 1,
    saturatedFat100g: 1,
    fat100g: 5.75,
    // Declared panel for barcode 5099801003315:
    // https://www.comptoir-irlandais.com/en/breakfast-cereals/11960-flahavan-s-organic-porridge-oats.html
    carbohydrates100g: 64,
    salt100g: 0.125,
    fibre100g: 8.25,
    protein100g: 11.25,
  },
  organic: true,
  source: "brand_verified",
};
const exampleScore = calculateFoodScore(exampleProduct);
const frootLoopsScore = calculateFoodScore(frootLoops);

const faqs = [
  {
    q: "What happens when product information is missing?",
    a: "Sláinte does not treat missing information as a clean label. An unknown ingredient list receives a neutral value, confidence falls when core fields are absent, and a product with too little reliable information is left unscored rather than guessed. The one exception is salt on a plain, single-ingredient food such as oats or honey: when the rest of the required panel is present but salt is undeclared, the score uses 0 g and says so. Processed and multi-ingredient foods still need a declared salt figure.",
  },
  {
    q: "Why can a product's score change?",
    a: "A manufacturer may reformulate the product, a more complete label record may replace an older one, or the published method may be updated. Sláinte scores the information attached to the exact barcode and explains the factors used at that time.",
  },
  {
    q: "Why does another scanner give the same product a different score?",
    a: "There is no universal scanner score. Apps choose different nutrition models, ingredient classifications, processing rules, weights and category limits. The useful test is whether a method is public, consistent and explains its result.",
  },
  {
    q: "Why are some categories capped?",
    a: "Per 100 g figures and short ingredient lists can flatter products such as condiments, confectionery, alcohol, breaded foods or sugary soft drinks. A soft drink with 8 g or more of added sugar per 100 ml, the top band of Ireland's sugar tax, is capped in Bad, and one with 2.5 to 8 g is never rated Good. Kombucha and water kefir brewed with live cultures are judged on their nutrition panel like milk kefir, because the sugar feeds the ferment, but they are still capped in Bad at 8 g or more. Refined syrups and table sugar are held at 34 or below, while pure honey and pure maple syrup are treated as single-ingredient foods. Industrial ingredients written in plain words, such as palm oil, refined seed oils, modified starch, gums, dextrose and flavourings, count against the ingredient score just like E numbers. One or two keep a product out of Excellent, three or four hold it at 64, and five or more keep it below Good. Published caps stop one favourable part of the label from overwhelming the product's overall purpose and profile.",
  },
  {
    q: "What should I do if a score looks wrong?",
    a: "Check that the barcode, product name, ingredients and nutrition match the pack in your hand. A different flavour or reformulated recipe can look almost identical. If the record is wrong, report the current label so it can be reviewed against the same published rules.",
  },
];

const searchSchema = z.object({
  category: z.enum(["food", "cosmetics", "supplements"]).catch("food").default("food"),
});

export const Route = createFileRoute("/methodology")({
  validateSearch: searchSchema,
  head: () => pageHead({ title, description, path: "/methodology", type: "article" }),
  component: MethodologyPage,
});

const LEADS = {
  food: "How Sláinte turns a food label into a score.",
  cosmetics: "How Sláinte reads the label on pads and tampons, toiletries, skin care and cleaning products.",
  supplements: "How Sláinte scores capsules, tablets and gummies.",
} as const;

function MethodologyPage() {
  const { category } = Route.useSearch();
  return (
    <PageShell>
      <BackLink />
      <PageHero
        h1="Sláinte Score Methodology"
        lead={LEADS[category]}
        intro={
          category === "cosmetics" ? (
            <p>
              Anything you put on your skin or hair is scored on its ingredients only. There are no
              calories to count, so the question is which ingredients have been flagged by EU
              safety reviewers and how high up the list they sit.
            </p>
          ) : category === "supplements" ? (
            <p>
              Supplements rarely carry a nutrition panel, so the score looks at what surrounds the
              vitamin or oil you are buying: the coating, the fillers, the sweeteners and the form
              each nutrient comes in.
            </p>
          ) : (
          <>
            <p>
              We read three things on the label: the nutrition, the ingredients and how processed the
              food is. Then we compare it with similar products, so a cereal is judged against
              cereals and a sauce against sauces.
            </p>
          </>
          )
        }
      />

      <MethodologyTabs active={category} />

      {category === "cosmetics" ? <CosmeticsMethodology /> : null}
      {category === "supplements" ? <SupplementsMethodology /> : null}
      {category === "food" ? <FoodMethodology /> : null}
    </PageShell>
  );
}

function FoodMethodology() {
  return (
    <>

      <div className="mx-auto max-w-4xl px-2 pb-4">
        <img
          src={journalMethod}
          alt="Illustration of oats, bread, milk, apples and crisps, with a magnifying glass over a nutrition panel"
          loading="eager"
          width={1536}
          height={864}
          className="aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
        />
      </div>

      <MethodologySummary
        points={[
          { label: "Out of 100.", text: "Every food and drink gets a score from 0 to 100. Higher is better." },
          { label: "Three parts.", text: "Just over half the score (55%) comes from the nutrition panel, about a third (30%) from the ingredients, and the rest (15%) from how processed the food is." },
          { label: "Nutrition", text: "is derived from the 2023 Nutri-Score nutrient profiling model, with published Sláinte modifications for our 0–100 system and category guardrails. It weighs sugar, salt, saturated fat and calories against fibre, protein, fruit and vegetables, all per 100 g." },
          { label: "Processing", text: "is rated with NOVA, a scale from 1 (plain foods like oats or milk) to 4 (factory-made foods with ingredients you would not cook with at home)." },
          { label: "Some foods have a ceiling.", text: "Alcohol, crisps, cakes and processed meat can never score highly, however good one number on the label looks." },
        ]}
      />

      {frootLoopsScore ? (
        <GoodVsBad
          title="Two breakfast cereals, side by side"
          intro="Both sit on the cereal shelf. One is plain oats. The other is mostly sugar, with added colourings."
          good={{ product: { ...exampleProduct, imageUrl: oatsImage.url } }}
          bad={{ product: frootLoops }}
        />
      ) : null}

      <ScoreCapsChart
        caps={[
          { value: SCORE_CAPS.sweetenedMax, label: "artificial sweeteners" },
          { value: SCORE_CAPS.processedMeatMax, label: "processed meat, such as sausages, ham or bacon" },
          { value: SCORE_CAPS.snackMax, label: "fried savoury snacks, such as crisps" },
          { value: SCORE_CAPS.condimentMax, label: "dense sauces and condiments, such as mayonnaise" },
          { value: SCORE_CAPS.preservedMeatMax, label: "processed meat with sulphites, nitrites or phosphates added" },
          { value: SCORE_CAPS.sweetBakeryMax, label: "cakes, pastries, biscuits or sweets" },
          { value: SCORE_CAPS.alcoholMax, label: "alcohol" },
        ]}
      />

      <Prose title="Fruit-rich Christmas pudding">
        <p>
          A Christmas pudding with at least 40% declared whole fruit and nuts uses a 34 to 38
          Poor ceiling instead of the ordinary sweet-bakery cap. More fruit and nuts lift it,
          while sugar, saturated fat and salt bring it down. It remains an occasional sweet,
          and puddings below that fruit threshold keep the ordinary cap.
        </p>
      </Prose>

      <Prose title="Not all sugar is the same">
        <p>
          The nutrition panel lists every gram of sugar together, so we also read the ingredient
          list and sort the sugar into three kinds.
        </p>
        <ul>
          <li><strong>Sugar inside whole food:</strong> whole and dried fruit such as dates, figs or raisins, and plain milk or yogurt. The sugar comes wrapped in the fruit's own fibre.</li>
          <li><strong>Free sweeteners:</strong> honey, maple syrup, agave and fruit juice concentrates. Natural, but the sugar is loose, so they count in full.</li>
          <li><strong>Refined added sugar:</strong> sugar, glucose-fructose syrup, dextrose, maltodextrin and similar. These always count in full.</li>
        </ul>
        <p>
          When a food is sweetened with whole dried fruit, lists no refined sugar and has more than
          6 g of fibre per 100 g, we score half of its sugar. The sugar in dates comes locked in
          their fibre, so it hits the body more slowly than syrup. A bar with 25.5 g of sugar and
          7.2 g of fibre from dates is scored as 12.75 g of sugar. Honey
          alongside the dates is allowed, but any refined sugar on the list cancels the offset.
          Ceilings for sweets, cakes and drinks still apply.
        </p>
      </Prose>

      <Prose title="Whole foods we read more closely">
        <p>
          Real food made the old way can look worse on a nutrition panel than it is, so the
          ingredient list is checked for five things.
        </p>
        <ul>
          <li><strong>Fresh dairy fat:</strong> when the fat comes from milk, cream or butter, with no palm, coconut or vegetable fat and no emulsifiers, we count 70% of its saturated fat. This is the only one of the five that moves the score.</li>
          <li><strong>Kitchen ingredients only:</strong> every ingredient is something you could buy and cook with. No stabilisers, gums, flavourings or modified starch.</li>
          <li><strong>Live cultures:</strong> kefir, live yogurt, raw kraut and kimchi are named as real ferments, so their natural sugar and salt are explained in context.</li>
          <li><strong>Real sourdough:</strong> flour, water, salt and a starter, with no commercial yeast or dough improvers.</li>
          <li><strong>Traditional cure:</strong> fish or meat with salt and real smoke only, no phosphates, nitrites or smoke flavouring. The salt still counts in full.</li>
        </ul>
      </Prose>

      <Prose title="A worked example: Flahavan's Organic Porridge Oats" tone="surface">
        <p>
          This example is calculated from the saved label record for barcode 5099801003315 using
          the same scoring function as the product page. Nothing below is a hand-written estimate.
        </p>
        <ul>
          <li><strong>Nutrition:</strong> {exampleScore.nutrition.normalizedScore}/100, weighted at 55%.</li>
          <li><strong>Ingredients:</strong> {exampleScore.ingredientScore}/100, weighted at 30%. The list is 100% organic wholegrain rolled oats with no flagged additives.</li>
          <li><strong>Processing and quality:</strong> {exampleScore.qualityScore}/100, weighted at 15%. It is NOVA 1, the least processed level: one ingredient, nothing added.</li>
          <li><strong>Final result:</strong> {exampleScore.score}/100, {exampleScore.band}. There is no sweetener penalty or category cap on this product.</li>
        </ul>
      </Prose>

      <FullDetail>
        <ScoreAnatomy />
      </FullDetail>

      <ArticleFaq items={faqs} />
      <MethodologyClosing />
    </>
  );
}
