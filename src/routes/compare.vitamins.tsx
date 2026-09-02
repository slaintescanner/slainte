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

const title = "Vitamin Comparison | Compare Amounts, Forms and Claims | Sláinte";
const description =
  "Compare vitamin products by amount, recommended serving, vitamin form, other ingredients, claims and Sláinte Score.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Compare", to: "/compare" },
  { label: "Vitamins", to: "/compare/vitamins" },
];

export const Route = createFileRoute("/compare/vitamins")({
  head: () => ({
    ...pageHead({ title, description, path: "/compare/vitamins", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Vitamin Comparison", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CompareVitaminsPage,
});

function CompareVitaminsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Vitamin Comparison"
        lead="Two vitamin products can look similar and contain very different formulations."
        intro={
          <p>
            Sláinte compares vitamin products by vitamin amount, recommended serving, form of vitamin,
            other ingredients, product claims, relevant label information and the Sláinte Score. Where
            claims are discussed, the EU Register of Nutrition and Health Claims is the regulatory
            reference.
          </p>
        }
      />

      <Block tone="card" title="What the comparison shows">
        <div className="pt-4">
          <Points
            items={[
              "Vitamin amount",
              "Recommended serving",
              "Form of vitamin",
              "Other ingredients",
              "Product claims",
              "Relevant label information",
              "Sláinte Score",
            ]}
          />
        </div>
      </Block>

      <Block title="Claims need a reference">
        <p>
          In the EU, nutrition and health claims must meet specific authorised conditions, so Sláinte
          points to the register rather than repeating marketing language.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Vitamins", to: "/supplements/vitamins" },
          { label: "Minerals", to: "/supplements/minerals" },
          { label: "Supplement Comparison", to: "/compare/supplements" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "EU register of nutrition and health claims",
            href: "https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register",
          },
          {
            label: "NIH Office of Dietary Supplements fact sheets",
            href: "https://ods.od.nih.gov/factsheets/list-all/",
          },
        ]}
      />

      <PageCta title="Compare vitamin products." />
    </PageShell>
  );
}
