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

const title = "Cereal Comparison | Compare Sugar, Fibre and Protein | Sláinte";
const description =
  "Compare breakfast cereals side by side on sugar, fibre, protein, ingredients and Sláinte Score.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Compare", to: "/compare" },
  { label: "Cereal", to: "/compare/cereal" },
];

export const Route = createFileRoute("/compare/cereal")({
  head: () => ({
    ...pageHead({ title, description, path: "/compare/cereal", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Cereal Comparison", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CompareCerealPage,
});

function CompareCerealPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Cereal Comparison"
        lead="Compare breakfast cereals without the guesswork."
        intro={
          <p>
            Sláinte compares cereal products using the information on their labels and explains the
            differences. Each comparison covers score, energy, sugars, fibre, protein, saturates, salt
            and ingredients, and always makes clear whether values are shown per 100 g, per serving, or
            both.
          </p>
        }
      />

      <Block tone="card" title="What the comparison shows">
        <div className="pt-4">
          <Points
            items={[
              "Sláinte Score",
              "Energy",
              "Sugars",
              "Fibre",
              "Protein",
              "Saturates",
              "Salt",
              "Ingredients",
            ]}
          />
        </div>
      </Block>

      <Block title="Consistent serving basis">
        <p>
          A serving size can make one product look very different from another, so the comparison
          states the basis for every figure it shows.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Cereal", to: "/food/cereal" },
          { label: "Protein Bar Comparison", to: "/compare/protein-bars" },
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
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

      <PageCta title="Compare cereals." />
    </PageShell>
  );
}
