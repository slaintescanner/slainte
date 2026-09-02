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

const title = "Protein Powder: How to Compare Protein Supplements | Sláinte";
const description =
  "Compare protein powders by protein content, ingredients, serving size and other product information with Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Supplements", to: "/supplements" },
  { label: "Protein Powder", to: "/supplements/protein-powder" },
];

export const Route = createFileRoute("/supplements/protein-powder")({
  head: () => ({
    ...pageHead({ title, description, path: "/supplements/protein-powder", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Protein Powder", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: ProteinPowderPage,
});

function ProteinPowderPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Protein Powder"
        lead="Protein powder is not one product category."
        intro={
          <>
            <p>
              Whey, casein, soy, pea and other protein powders can have different formulations and
              nutritional profiles.
            </p>
            <p>
              Compare protein per serving alongside the serving size, the protein source, the added
              ingredients, and the carbohydrate, sugar and fat figures. Sláinte helps you compare what is
              actually in the tub.
            </p>
          </>
        }
      />

      <Block tone="card" title="What should you compare?">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                title: "Protein per serving",
                body: "Look beyond the headline number and check the serving size.",
              },
              {
                title: "Protein source",
                body: "The source can help explain the formulation.",
              },
              {
                title: "Added ingredients",
                body: "Flavourings, sweeteners, thickeners, emulsifiers and other ingredients can vary.",
              },
              {
                title: "Carbohydrates and sugars",
                body: "These can differ significantly between products.",
              },
              { title: "Fat", body: "Check total and saturated fat where relevant." },
              {
                title: "Instructions and warnings",
                body: "Product instructions and label warnings are part of the picture.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="A higher protein percentage is not the only factor">
        <p>
          The right product depends on why someone is using protein powder, their diet, preferences
          and the product itself.
        </p>
        <p>Sláinte's role is to make those differences easier to see.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Protein Powder Comparisons", to: "/compare/protein-powder" },
          { label: "Creatine", to: "/supplements/creatine" },
          { label: "Vitamins", to: "/supplements/vitamins" },
          { label: "Supplement Guide", to: "/learn/supplements" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "EU rules on food supplements",
            href: "https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-supplements_en",
          },
        ]}
      />

      <PageCta title="Compare protein powders." />
    </PageShell>
  );
}
