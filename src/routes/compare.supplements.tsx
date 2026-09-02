import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  Disclaimer,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Supplement Comparison | Compare Labels Side By Side | Sláinte";
const description =
  "Compare supplements using label information such as active ingredients, amount per portion, other ingredients and Sláinte Score.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Compare", to: "/compare" },
  { label: "Supplements", to: "/compare/supplements" },
];

export const Route = createFileRoute("/compare/supplements")({
  head: () => ({
    ...pageHead({ title, description, path: "/compare/supplements", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Supplement Comparison", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CompareSupplementsPage,
});

function CompareSupplementsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Supplement Comparison"
        lead="Compare supplements with the label in front of you."
        intro={
          <p>
            Sláinte comparisons focus on product information that consumers can actually verify. Depending
            on the category, that includes active ingredients, amount per recommended portion, serving
            size, reference intake information, other ingredients, warnings and the Sláinte Score.
          </p>
        }
      />

      <Block tone="card" title="What the comparison shows">
        <div className="pt-4">
          <Points
            items={[
              "Active ingredients",
              "Amount per recommended portion",
              "Serving size",
              "Reference intake information",
              "Other ingredients",
              "Warnings",
              "Sláinte Score",
            ]}
          />
        </div>
      </Block>

      <Disclaimer>
        A higher score never means a supplement is medically more appropriate for an individual. Sláinte
        provides product information, not medical advice.
      </Disclaimer>

      <RelatedLinks
        links={[
          { label: "Vitamin Comparison", to: "/compare/vitamins" },
          { label: "Protein Powder Comparison", to: "/compare/protein-powder" },
          { label: "Supplements", to: "/supplements" },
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

      <PageCta title="Compare supplements." />
    </PageShell>
  );
}
