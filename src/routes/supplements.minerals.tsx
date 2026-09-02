import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Minerals: Supplement Guide and Product Comparison | Sláinte";
const description =
  "Understand mineral supplements including magnesium and other common minerals, and compare products with Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Supplements", to: "/supplements" },
  { label: "Minerals", to: "/supplements/minerals" },
];

export const Route = createFileRoute("/supplements/minerals")({
  head: () => ({
    ...pageHead({ title, description, path: "/supplements/minerals", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Minerals", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: MineralsPage,
});

function MineralsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Minerals"
        lead="Minerals are part of everyday nutrition."
        intro={
          <>
            <p>
              Minerals such as magnesium, calcium, iron and zinc are nutrients that the body needs for
              different functions. They can come from food, fortified foods and supplements.
            </p>
            <p>
              A varied diet can provide many essential nutrients, so read the label carefully and
              compare the amount per portion, the form used and the other ingredients.
            </p>
          </>
        }
      />

      <Block tone="card" title="Common minerals">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              { title: "Magnesium", body: "Involved in normal muscle and nervous system function." },
              { title: "Calcium", body: "Relevant for the maintenance of normal bones and teeth." },
              { title: "Iron", body: "Involved in normal oxygen transport in the body." },
              { title: "Zinc", body: "Contributes to normal immune system function." },
              { title: "Selenium", body: "A trace mineral with several nutrient roles." },
              { title: "Potassium", body: "An electrolyte involved in normal muscle function." },
            ]}
          />
        </div>
        <p className="pt-8">
          Each page explains the nutrient in plain language and distinguishes established evidence
          from marketing claims.
        </p>
      </Block>

      <Block title="Food first, supplement when appropriate">
        <p>A varied diet can provide many essential nutrients.</p>
        <p>
          Supplements can be useful in specific situations, but they are not automatically necessary
          simply because a product is available.
        </p>
      </Block>

      <Block tone="surface" title="Read the label carefully">
        <Points
          items={[
            "Recommended daily portion",
            "Amount per portion",
            "Form of the mineral",
            "Other ingredients",
            "Warnings",
            "Reference intake information where applicable",
          ]}
        />
      </Block>

      <RelatedLinks
        links={[
          { label: "Vitamins", to: "/supplements/vitamins" },
          { label: "Protein Powder", to: "/supplements/protein-powder" },
          { label: "Creatine", to: "/supplements/creatine" },
          { label: "Supplement Guide", to: "/learn/supplements" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "NIH Office of Dietary Supplements magnesium fact sheet",
            href: "https://ods.od.nih.gov/factsheets/Magnesium-Consumer/",
          },
          {
            label: "EU rules on food supplements",
            href: "https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-supplements_en",
          },
        ]}
      />

      <PageCta title="Compare mineral products." />
    </PageShell>
  );
}
