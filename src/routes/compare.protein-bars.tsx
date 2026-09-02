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

const title = "Protein Bar Comparison | Compare Protein, Sugar and Ingredients | Sláinte";
const description = "Compare protein bars side by side and see which scores better and why.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Compare", to: "/compare" },
  { label: "Protein Bars", to: "/compare/protein-bars" },
];

export const Route = createFileRoute("/compare/protein-bars")({
  head: () => ({
    ...pageHead({ title, description, path: "/compare/protein-bars", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Protein Bar Comparison", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CompareProteinBarsPage,
});

function CompareProteinBarsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Protein Bar Comparison"
        lead="Which protein bar is better?"
        intro={
          <>
            <p>The answer depends on what you are comparing.</p>
            <p>
              A Sláinte comparison places two bars side by side on score, protein, sugar, fibre,
              saturates, salt and ingredients, then explains what the difference actually means.
            </p>
          </>
        }
      />

      <Block tone="card" title="Compare protein bars side by side">
        <p>Every comparison shows the same factors for both products:</p>
        <div className="pt-4">
          <Points
            items={[
              "Sláinte Score",
              "Protein",
              "Sugar",
              "Fibre",
              "Saturates",
              "Salt",
              "Ingredients",
              "Serving basis",
            ]}
          />
        </div>
      </Block>

      <Block title="Why isn't this score higher?">
        <p>Each comparison includes a concise explanation based on the actual product data.</p>
        <p>
          Where a comparable alternative exists, Sláinte also answers the follow up question: what would
          you choose instead?
        </p>
      </Block>

      <Block tone="surface" title="Comparison rules">
        <Points
          items={[
            "Never invent scores",
            "Never compare products using stale data",
            "Show the source or date of the product information",
            "Update the page when a formulation changes",
          ]}
        />
        <p className="pt-8">
          Once Sláinte holds enough product data, individual comparison pages such as one bar versus
          another will be published, and only where the comparison carries meaningful information.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Protein Bars", to: "/food/protein-bars" },
          { label: "Cereal Comparison", to: "/compare/cereal" },
          { label: "Protein Powder Comparison", to: "/compare/protein-powder" },
          { label: "Sláinte Score", to: "/slainte-score" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "Regulation (EU) No 1169/2011 on food information to consumers",
            href: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32011R1169",
          },
        ]}
      />

      <PageCta title="Compare protein bars." />
    </PageShell>
  );
}
