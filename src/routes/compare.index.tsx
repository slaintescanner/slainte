import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Compare Food and Supplements | Sláinte";
const description =
  "Compare food and supplement products side by side with Sláinte and see which products score better and why.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Compare", to: "/compare" },
];

export const Route = createFileRoute("/compare/")({
  head: () => ({
    ...pageHead({ title, description, path: "/compare" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: ComparePage,
});

function ComparePage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Compare Products"
        lead="Better choices, made simpler."
        intro={
          <>
            <p>A score becomes more useful when you can compare it.</p>
            <p>
              Sláinte lets you compare similar products side by side, helping you understand the
              differences that matter.
            </p>
          </>
        }
      />

      <Block tone="card" title="Compare the things you actually buy">
        <div className="pt-4">
          <Points
            items={[
              "Protein bars",
              "Cereals",
              "Drinks",
              "Protein powders",
              "Vitamins",
              "Minerals",
              "Creatine",
              "Other products in the Sláinte database",
            ]}
          />
        </div>
      </Block>

      <Block title="What can you compare?">
        <p>
          Sláinte can surface differences in the product information that influence the overall result.
          For example:
        </p>
        <div className="pt-6">
          <CardGrid
            columns={2}
            cards={[
              { label: "Product A", title: "63 / 100", body: "Okay" },
              { label: "Product B", title: "91 / 100", body: "Excellent" },
            ]}
          />
        </div>
        <p className="pt-6">
          Then Sláinte explains the difference. Product B may have more protein, less sugar, a simpler
          ingredient list, or another combination of factors that affect the score.
        </p>
      </Block>

      <Block tone="surface" title="Compare like with like">
        <p>The most useful comparison is usually between products serving the same purpose.</p>
        <p>A cereal should be compared with other cereals.</p>
        <p>A protein bar should be compared with other protein bars.</p>
        <p>A supplement should be compared with relevant alternatives.</p>
        <p>
          This avoids creating misleading comparisons between products with completely different
          roles.
        </p>
      </Block>

      <Block title="The goal is not to pick for you">
        <p>Sláinte can identify a stronger scoring option, but the final decision is yours.</p>
        <p>
          Price, taste, dietary requirements, allergies, availability and personal preference all
          matter.
        </p>
      </Block>

      <RelatedLinks
        title="Comparison hubs"
        links={[
          { label: "Protein Bar Comparisons", to: "/compare/protein-bars" },
          { label: "Cereal Comparisons", to: "/compare/cereal" },
          { label: "Protein Powder Comparisons", to: "/compare/protein-powder" },
          { label: "Supplement Comparisons", to: "/compare/supplements" },
          { label: "Vitamin Comparisons", to: "/compare/vitamins" },
          { label: "Sláinte Score", to: "/slainte-score" },
        ]}
      />

      <PageCta title="Put two products side by side." />
    </PageShell>
  );
}
