import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  Disclaimer,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Supplement Guide | Vitamins, Minerals and More | Sláinte";
const description =
  "Learn how to read supplement labels, understand ingredients and compare vitamins, minerals, protein powders and other supplements.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Learn", to: "/learn/supplements" },
  { label: "Supplement Guide", to: "/learn/supplements" },
];

export const Route = createFileRoute("/learn/supplements")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/supplements", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Supplement Guide", description, path: "/learn/supplements", reviewed: "2026-08-14" }),
    ],
  }),
  component: SupplementGuidePage,
});

function SupplementGuidePage() {
  return (
    <PageShell>
      <PageHero
        h1="Supplement Guide"
        lead="Supplements are products, not shortcuts."
        intro={
          <>
            <p>
              Food supplements are concentrated sources of nutrients or other substances with a
              nutritional or physiological effect. They can be sold as tablets, capsules, powders,
              liquids and other dose forms.
            </p>
            <p>
              The important question is not whether a supplement sounds impressive. It is what the
              product contains, how much it contains, and whether the label is clear.
            </p>
          </>
        }
      />

      <Block tone="card" title="What to look for">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                title: "Serving size",
                body: "Understand the portion the label uses and the recommended daily consumption.",
              },
              {
                title: "Active ingredients",
                body: "Look at the nutrients or other substances the product is designed to provide.",
              },
              {
                title: "Amount per serving",
                body: "A large number on the front of a bottle does not tell you everything. Check how much is provided per recommended portion.",
              },
              {
                title: "Other ingredients",
                body: "Capsules, powders and tablets may contain flavours, sweeteners, stabilisers or carriers.",
              },
              {
                title: "Warnings",
                body: "Follow the product's directions and warnings. Do not exceed the stated recommended daily dose.",
              },
              {
                title: "Claims",
                body: "Nutrition and health claims in the EU are regulated and authorised claims have conditions of use.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="Supplements should complement a varied diet">
        <p>
          Irish and EU rules require food supplements to state that they should not be used as a
          substitute for a varied diet.
        </p>
        <p>Sláinte follows that principle.</p>
      </Block>

      <Block tone="surface" title="Be careful with health claims">
        <p>
          Nutrition and health claims about foods and supplements in the EU are subject to specific
          rules. Authorised claims have conditions of use.
        </p>
        <p>Sláinte explains evidence without turning marketing language into medical claims.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Supplements", to: "/supplements" },
          { label: "Vitamins", to: "/supplements/vitamins" },
          { label: "Protein Powder", to: "/supplements/protein-powder" },
          { label: "Creatine", to: "/supplements/creatine" },
          { label: "Ingredient Guide", to: "/learn/ingredients" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "EU rules on food supplements (Directive 2002/46/EC)",
            href: "https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-supplements_en",
          },
          {
            label: "EU register of nutrition and health claims",
            href: "https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register",
          },
        ]}
      />

      <Disclaimer>
        Food supplements are regulated as food, not as medicines. Sláinte does not provide medical
        advice, diagnosis or treatment.
      </Disclaimer>

      <PageCta title="Understand what's inside." />
    </PageShell>
  );
}
