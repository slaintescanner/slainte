import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  Disclaimer,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Sláinte Recommendations | Find a Better-Scoring Alternative";
const description =
  "Sláinte recommendations help you find comparable products that score better and explain what makes them different.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Recommendations", to: "/recommendations" },
];

export const Route = createFileRoute("/recommendations")({
  head: () => ({
    ...pageHead({ title, description, path: "/recommendations" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: RecommendationsPage,
});

function RecommendationsPage() {
  return (
    <PageShell>
      <PageHero
        h1="Sláinte Recommendations"
        lead="More than a score."
        intro={
          <>
            <p>A score tells you where a product lands.</p>
            <p>A recommendation helps you decide what to look at next.</p>
            <p>
              When a product scores Poor or Bad, Sláinte shows a comparable product from the same shelf
              that scores better using the same method. Sláinte+ members see every better option on
              every product, and swaps for their own lowest-scoring scans.
            </p>
          </>
        }
      />

      <Block tone="card" title="Why recommendations matter">
        <p>Knowing that one product scores 63 and another scores 91 is useful.</p>
        <p>Knowing why they differ is more useful.</p>
        <p>Sláinte can surface the relevant differences so you can understand what changed.</p>
      </Block>

      <Block title="Recommendations should be comparable">
        <p>Every product is placed on one of more than 150 shelves, from Greek yoghurt and sliced bread to shower gel and washing-up liquid. A swap only ever comes from the same shelf, and food is never swapped for a wash or a cleaner.</p>
        <div className="pt-6">
          <CardGrid
            columns={2}
            cards={[
              {
                label: "Useful",
                title: "Protein bar to protein bar",
                body: "A like for like alternative in the same category, scored the same way.",
              },
              {
                label: "Not useful",
                title: "Protein bar to salad",
                body: "Different purpose, so the comparison tells you very little.",
              },
            ]}
          />
        </div>
        <div className="pt-6">
          <Points
            items={[
              "Same shelf, and the same kind of product: a chocolate milk never replaces a chocolate bar",
              "At least 8 points higher on the Sláinte Score",
              "No worse on the reason people buy it, so a protein bar swap keeps its protein",
              "Irish and UK products ranked first",
              "If nothing qualifies, Sláinte says so rather than suggesting filler",
            ]}
          />
        </div>
        <p className="pt-6">
          The recommendation should help answer one question: if I want something like this, is there
          a better option?
        </p>
      </Block>

      <Block tone="surface" title="What Sláinte can explain">
        <p>A recommendation may highlight differences in:</p>
        <div className="pt-4">
          <Points
            items={[
              "Protein",
              "Sugar",
              "Fibre",
              "Saturated fat",
              "Salt",
              "Ingredient complexity",
              "Added ingredients",
              "Other category specific factors",
            ]}
          />
        </div>
        <p className="pt-6">
          Only real, measured differences per 100 g are listed, such as "7 g less sugar per 100 g" or "No artificial sweeteners detected". Brand never affects the ranking, and there are no paid placements.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Compare Products", to: "/compare" },
          { label: "Methodology", to: "/methodology" },
          { label: "Sláinte Score", to: "/slainte-score" },
          { label: "Supplements", to: "/supplements" },
        ]}
      />

      <Disclaimer>
        Sláinte recommendations are based on product information and Sláinte's scoring methodology. They do
        not account for medical conditions, medications, allergies, pregnancy, or other individual
        circumstances unless Sláinte explicitly introduces a validated personalisation feature.
      </Disclaimer>

    </PageShell>
  );
}
