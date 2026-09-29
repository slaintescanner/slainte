import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Nutrition Guide | Understand Food Labels and Nutrition | Sláinte";
const description =
  "A clear guide to nutrition, food labels, protein, sugar, fibre, fat, salt and other information found on packaged food.";
const reviewed = "August 2026";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Learn", to: "/learn/nutrition" },
  { label: "Nutrition Guide", to: "/learn/nutrition" },
];

export const Route = createFileRoute("/learn/nutrition")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/nutrition", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Nutrition Guide", description, path: "/learn/nutrition", reviewed: "2026-08-14" }),
    ],
  }),
  component: NutritionGuidePage,
});

function NutritionGuidePage() {
  return (
    <PageShell>
      <PageHero
        h1="Nutrition Guide"
        lead="Nutrition without the noise."
        intro={
          <>
            <p>Nutrition advice can become complicated very quickly.</p>
            <p>
              This guide focuses on the information you are most likely to see on a food label,
              including protein, carbohydrates, fat, fibre, sugars and salt, and explains what each
              one means in plain English so you can compare packaged products with more confidence.
            </p>
          </>
        }
      />

      <Block tone="card" title="Start with the basics">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                title: "Protein",
                body: "A macronutrient that contributes to normal body functions, found in meat, fish, eggs, dairy, legumes, nuts and seeds. More protein does not automatically make a product better.",
              },
              {
                title: "Carbohydrates",
                body: "Sugars and starches. An important source of energy. The quality and context of the food containing them matters.",
              },
              {
                title: "Fat",
                body: "An essential nutrient. Labels separate total fat from saturated fat and may give information about other types of fat.",
              },
              {
                title: "Fibre",
                body: "Found in foods such as whole grains, legumes, fruit, vegetables, nuts and seeds.",
              },
              {
                title: "Sugars",
                body: "Not a single category nutritionally. Labels can distinguish total sugars from added sugars depending on the labelling system used.",
              },
              {
                title: "Salt",
                body: "Salt contributes sodium to the diet. EU labels generally declare salt rather than sodium in the mandatory nutrition declaration.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="Nutrition is a pattern">
        <p>One number on one label cannot describe an entire diet.</p>
        <p>Sláinte's purpose is to help you make more informed product level decisions.</p>
      </Block>

      <RelatedLinks
        title="Learn more"
        links={[
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
          { label: "Ingredient Guide", to: "/learn/ingredients" },
          { label: "Nutrition FAQs", to: "/learn/faqs" },
          { label: "Sláinte Score", to: "/slainte-score" },
          { label: "Food", to: "/food" },
        ]}
      />

      <Sources
        reviewed={reviewed}
        sources={[
          {
            label: "EFSA dietary reference values for nutrients",
            href: "https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values",
          },
          {
            label: "EU food based dietary guidance",
            href: "https://knowledge4policy.ec.europa.eu/health-promotion-knowledge-gateway/food-based-dietary-guidelines-europe_en",
          },
        ]}
      />

      <PageCta title="Know what's inside." copy="Scan a product and see what Sláinte finds." />
    </PageShell>
  );
}
