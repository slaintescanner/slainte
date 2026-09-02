import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  Disclaimer,
  PageCta,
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
        crumbs={crumbs}
        h1="Sláinte Recommendations"
        lead="More than a score."
        intro={
          <>
            <p>A score tells you where a product lands.</p>
            <p>A recommendation helps you decide what to look at next.</p>
            <p>
              When Sláinte identifies a product with a weaker score, it can show comparable products
              that score better according to the same methodology.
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
        <p>Sláinte recommendations should prioritise products that are genuinely comparable.</p>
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
          The exact factors shown depend on the category and Sláinte's published methodology.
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

      <PageCta title="Find the better option. Understand why." />
    </PageShell>
  );
}
