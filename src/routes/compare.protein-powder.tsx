import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Protein Powder Comparison | Compare What Is In The Tub | Sláinte";
const description =
  "Compare protein powders on protein per serving, source, ingredients, serving size and Sláinte Score.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Compare", to: "/compare" },
  { label: "Protein Powder", to: "/compare/protein-powder" },
];

export const Route = createFileRoute("/compare/protein-powder")({
  head: () => ({
    ...pageHead({ title, description, path: "/compare/protein-powder", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Protein Powder Comparison", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CompareProteinPowderPage,
});

function CompareProteinPowderPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Protein Powder Comparison"
        lead="Compare protein powders by what is actually in the tub."
        intro={
          <p>
            Two tubs can advertise similar protein numbers and still differ in source, serving size and
            added ingredients. Sláinte compares protein per serving, protein source, energy, carbohydrate,
            sugars, fat, saturates, ingredients and score, then explains the meaningful differences
            rather than simply declaring a winner.
          </p>
        }
      />

      <Block tone="card" title="What the comparison shows">
        <div className="pt-4">
          <Points
            items={[
              "Protein per serving",
              "Protein source",
              "Energy",
              "Carbohydrate",
              "Sugars",
              "Fat",
              "Saturates",
              "Ingredients",
              "Serving size",
              "Sláinte Score",
            ]}
          />
        </div>
      </Block>

      <Block title="No winner declarations without context">
        <p>
          The right product depends on why someone is using protein powder, so the comparison explains
          what each difference means instead of ranking products in the abstract.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Protein Powder", to: "/supplements/protein-powder" },
          { label: "Supplement Comparison", to: "/compare/supplements" },
          { label: "Sláinte Score", to: "/slainte-score" },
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
