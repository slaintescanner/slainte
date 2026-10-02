import { createFileRoute } from "@tanstack/react-router";
import {
  BackLink,
  Block,
  CardGrid,
  PageHero,
  PageShell,
} from "@/components/nura/page-shell";
import { Scale } from "lucide-react";
import { z } from "zod";
import {
  CosmeticsMethodology,
  MethodologyTabs,
  SupplementsMethodology,
  cosmeticsFaqs,
  supplementsFaqs,
} from "@/components/nura/methodology-tabs";
import { ArticleFaq, ArticleImage, ProductExample, Prose } from "@/components/nura/article";
import { FullDetail, MethodologySummary, ScoreCapsChart } from "@/components/nura/methodology-visuals";
import { SCORE_CAPS } from "@/services/score/thresholds";
import { ScoreAnatomy } from "@/components/nura/score-anatomy";
import { calculateFoodScore } from "@/services/score/foodScore";
import type { Product } from "@/services/products/types";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import journalMethod from "@/assets/methodology/food-hero.jpg";
import methodologyFlow from "@/assets/journal/methodology-score-flow.jpg";
import oatsImage from "@/assets/flahavans-oats.jpg.asset.json";
import productInfoIcon from "@/assets/principles/product-info.png";
import compareProductsIcon from "@/assets/principles/compare-products.png";
import multipleFactorsIcon from "@/assets/principles/multiple-factors.png";
import explainResultIcon from "@/assets/principles/explain-result.png";
import avoidFalsePrecisionIcon from "@/assets/principles/avoid-false-precision.png";
import publishWeightingIcon from "@/assets/principles/publish-weighting.png";

const title = "Sláinte Score Methodology | How Food, Cosmetics and Supplements Are Scored";
const description =
  "How the Sláinte Score works for food, cosmetics and supplements: what each one is scored on, the exact weights and caps, and worked examples from real labels.";
const crumbs = [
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
    salt100g: 0.125,
    fibre100g: 8.25,
    protein100g: 11.25,
  },
  organic: true,
  source: "brand_verified",
};
const exampleScore = calculateFoodScore(exampleProduct);

const faqs = [
  {
    q: "What happens when product information is missing?",
    a: "Sláinte does not treat missing information as a clean label. An unknown ingredient list receives a neutral value, confidence falls when core fields are absent, and a product with too little reliable information is left unscored rather than guessed.",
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
    a: "Per 100 g figures and short ingredient lists can flatter products such as condiments, confectionery, alcohol or breaded foods. Published caps stop one favourable part of the label from overwhelming the product's overall purpose and profile.",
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
  head: () => ({
    ...pageHead({ title, description, path: "/methodology", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Sláinte Score Methodology", description, reviewed: "2026-09-21" }),
      faqJsonLd([...faqs, ...cosmeticsFaqs, ...supplementsFaqs]),
    ],
  }),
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
          { label: "Nutrition", text: "is rated with Nutri-Score, the system used on packs in France, Belgium and Germany. It weighs sugar, salt, saturated fat and calories against fibre, protein, fruit and vegetables, all per 100 g." },
          { label: "Processing", text: "is rated with NOVA, a scale from 1 (plain foods like oats or milk) to 4 (factory-made foods with ingredients you would not cook with at home)." },
          { label: "Some foods have a ceiling.", text: "Alcohol, crisps, cakes and processed meat can never score highly, however good one number on the label looks." },
        ]}
      />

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

      <Block tone="card" title="Methodology in the open">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-background px-6 py-14 sm:px-10 sm:py-20">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-risk-high/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-risk-free/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl text-center">
            <Scale className="mx-auto h-10 w-10 text-accent-foreground" aria-hidden />
            <p className="mx-auto mt-5 max-w-2xl text-base leading-snug text-muted-foreground sm:text-lg">
              We don't hide the formula. Our scoring combines nutritional quality, ingredient risk, processing indicators, and category-specific guardrails. If you think we've got something wrong, we want to know.
            </p>
          </div>
        </div>
      </Block>

      <Block tone="background" title="How we score, and why">
        <div className="pt-6">
          <FullDetail>
            <ScoreAnatomy />
          </FullDetail>
        </div>
      </Block>

      <ArticleImage
        src={methodologyFlow}
        alt="Illustration showing nutrition, ingredients and processing flowing into a four-colour score gauge"
        caption="Three measured parts feed one score, then published category rules are applied."
      />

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
        <p>
          The final number is not a judgement based on the front of the pack. It follows from the
          declared nutrition, the ingredient list and the processing signals in the verified record.
        </p>
      </Prose>

      <ProductExample
        image={oatsImage}
        alt="Flahavan's Organic Porridge Oats pack"
        brand="Flahavan's"
        name="Organic Porridge Oats"
        score={exampleScore.score}
        facts={exampleScore.reasons}
        note="This worked example is generated from the live scoring engine, so its component values and final band change together if the method changes."
      />

      <Block tone="card" title="The principles">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                label: "01",
                icon: <img src={productInfoIcon} alt="" aria-hidden loading="lazy" width={1024} height={1024} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />,
                title: "Use product information",
                body: "Sláinte scores information that can be traced to the product label or another clearly identified data source.",
              },
              {
                label: "02",
                icon: <img src={compareProductsIcon} alt="" aria-hidden loading="lazy" width={1024} height={1024} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />,
                title: "Compare appropriate products",
                body: "A protein bar and a breakfast cereal do not serve the same role, so category specific logic matters.",
              },
              {
                label: "03",
                icon: <img src={multipleFactorsIcon} alt="" aria-hidden loading="lazy" width={1024} height={1024} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />,
                title: "Consider multiple factors",
                body: "The score is not driven by a single nutrient. Protein, fibre, sugar, saturated fat, salt, energy and ingredient characteristics all contribute.",
              },
              {
                label: "04",
                icon: <img src={explainResultIcon} alt="" aria-hidden loading="lazy" width={1024} height={1024} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />,
                title: "Explain the result",
                body: "Every score is accompanied by a human readable explanation of why the product scored the way it did.",
              },
              {
                label: "05",
                icon: <img src={avoidFalsePrecisionIcon} alt="" aria-hidden loading="lazy" width={1024} height={1024} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />,
                title: "Avoid false precision",
                body: "A score of 81 versus 82 can imply more precision than the data supports, so small differences are not presented as meaningful.",
              },
              {
                label: "06",
                icon: <img src={publishWeightingIcon} alt="" aria-hidden loading="lazy" width={1024} height={1024} className="h-20 w-20 object-contain sm:h-24 sm:w-24" />,
                title: "Publish the weighting",
                 body: "The live weighting is published here: 55% nutrition, 30% ingredients and 15% processing and quality.",
              },
            ]}
          />
        </div>
      </Block>

      <ArticleFaq items={faqs} />

    </>
  );
}
