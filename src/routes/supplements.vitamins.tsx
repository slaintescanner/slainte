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

const title = "Vitamins: Supplement Guide and Product Comparison | Sláinte";
const description =
  "Understand vitamin supplements, label information, ingredients and product differences with Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Supplements", to: "/supplements" },
  { label: "Vitamins", to: "/supplements/vitamins" },
];

export const Route = createFileRoute("/supplements/vitamins")({
  head: () => ({
    ...pageHead({ title, description, path: "/supplements/vitamins", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Vitamins", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: VitaminsPage,
});

function VitaminsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Vitamins"
        lead="Vitamins are nutrients. Supplements are products."
        intro={
          <>
            <p>
              Vitamins are essential nutrients involved in many biological processes. Vitamin
              supplements can provide vitamins in concentrated forms, but the product label matters.
            </p>
            <p>
              Compare the amount per recommended serving, the form used, the other ingredients and
              the warnings, and remember that more of a nutrient is not automatically better.
            </p>
          </>
        }
      />

      <Block tone="card" title="Common vitamins">
        <div className="pt-6">
          <CardGrid
            columns={4}
            cards={[
              { title: "Vitamin A", body: "Involved in vision, immune function and cell processes." },
              { title: "Vitamin B complex", body: "A group of B vitamins with distinct roles." },
              { title: "Vitamin B12", body: "Relevant for people with limited dietary sources." },
              { title: "Vitamin C", body: "Water soluble and found in many fruits and vegetables." },
              { title: "Vitamin D", body: "Intake can depend on diet, sunlight and life stage." },
              { title: "Vitamin E", body: "Fat soluble and present in oils, nuts and seeds." },
              { title: "Vitamin K", body: "Involved in normal blood clotting." },
              { title: "Multivitamins", body: "Combination products where the label detail matters." },
            ]}
          />
        </div>
      </Block>

      <Block title="What each vitamin page covers">
        <Points
          items={[
            "What the vitamin is",
            "What it does in the body",
            "Food sources",
            "Supplement forms",
            "What the label tells you",
            "Relevant safety considerations",
            "Authorised health claims where relevant",
            "What Sláinte evaluates",
          ]}
        />
      </Block>

      <Block tone="surface" title="Do not assume more is better">
        <p>More of a nutrient is not automatically better.</p>
        <p>
          The appropriate intake depends on the nutrient, individual circumstances and total intake
          from food and supplements.
        </p>
      </Block>

      <Block title="Compare products">
        <p>
          Sláinte can help compare vitamin products by amount per recommended serving, formulation,
          ingredient list and other relevant information.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Minerals", to: "/supplements/minerals" },
          { label: "Protein Powder", to: "/supplements/protein-powder" },
          { label: "Creatine", to: "/supplements/creatine" },
          { label: "Supplement Guide", to: "/learn/supplements" },
          { label: "Vitamin Comparisons", to: "/compare/vitamins" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "NIH Office of Dietary Supplements fact sheets",
            href: "https://ods.od.nih.gov/factsheets/list-all/",
          },
          {
            label: "EFSA dietary reference values",
            href: "https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values",
          },
        ]}
      />

      <PageCta title="Compare vitamin products." />
    </PageShell>
  );
}
