import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Food Nutrition and Product Scores | Sláinte";
const description =
  "Explore food categories, nutrition guides and Sláinte Scores for everyday packaged foods.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Food", to: "/food" },
];

export const Route = createFileRoute("/food/")({
  head: () => ({
    ...pageHead({ title, description, path: "/food" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: FoodPage,
});

function FoodPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Food"
        lead="Food is more than a label."
        intro={
          <>
            <p>
              From breakfast cereals to snacks and drinks, packaged food can contain a lot of
              information. Sláinte helps you understand it faster.
            </p>
            <p>
              Explore food categories, learn how to read nutrition information, and compare products
              using the Sláinte Score.
            </p>
          </>
        }
      />

      <Block tone="card" title="Explore food categories">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                title: "Protein Bars",
                body: "Compare protein, sugar, ingredients and other relevant information.",
              },
              {
                title: "Cereal",
                body: "Understand nutrition information, ingredients and product differences.",
              },
              {
                title: "Drinks",
                body: "Compare packaged drinks and understand what is driving their scores.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="What Sláinte looks at">
        <p>The factors that matter depend on the product category.</p>
        <p>
          Sláinte can consider relevant nutrition information, ingredient characteristics and other
          product data defined by the Sláinte methodology.
        </p>
      </Block>

      <Block tone="surface" title="Food is not a binary choice">
        <p>A product does not need to be perfect to have a place in your diet.</p>
        <p>Nutrition is about overall dietary patterns, not one isolated food.</p>
        <p>
          European food based dietary guidance generally emphasises variety and nutrient dense foods
          while limiting excessive intake of foods high in saturated fat, sugars and salt.
        </p>
        <p>
          Sláinte's role is to make packaged food information easier to understand within that broader
          context.
        </p>
      </Block>

      <RelatedLinks
        title="Explore more"
        links={[
          { label: "Protein Bars", to: "/food/protein-bars" },
          { label: "Cereal", to: "/food/cereal" },
          { label: "Drinks", to: "/food/drinks" },
          { label: "Nutrition Guide", to: "/learn/nutrition" },
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
          { label: "Scan Products", to: "/scan" },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
