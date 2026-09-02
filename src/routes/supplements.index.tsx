import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  Disclaimer,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Supplements Guide and Product Scores | Sláinte";
const description =
  "Understand vitamins, minerals, protein powders and other supplements with clear product information and Sláinte Scores.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Supplements", to: "/supplements" },
];

export const Route = createFileRoute("/supplements/")({
  head: () => ({
    ...pageHead({ title, description, path: "/supplements" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: SupplementsPage,
});

function SupplementsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Supplements"
        lead="Supplements deserve a closer look."
        intro={
          <>
            <p>
              Supplements can be useful sources of nutrients or other substances, but the label
              matters.
            </p>
            <p>
              Sláinte helps you understand what a supplement contains, how the product is presented, and
              how it compares with alternatives.
            </p>
          </>
        }
      />

      <Block tone="card" title="Explore supplements">
        <div className="pt-6">
          <CardGrid
            columns={4}
            cards={[
              {
                title: "Vitamins",
                body: "Understand common vitamin supplements and compare products.",
              },
              {
                title: "Minerals",
                body: "Explore mineral supplements and the information that matters on their labels.",
              },
              {
                title: "Protein Powder",
                body: "Compare protein powders and understand differences between products.",
              },
              {
                title: "Creatine",
                body: "Learn what creatine is, what products contain it, and how to compare them.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="Read the label">
        <p>
          In Ireland and the EU, food supplements have specific labelling requirements. Supplement
          labels can include the portion recommended for daily consumption, warnings about exceeding
          the stated dose, and statements that supplements should not replace a varied diet.
        </p>
        <p>Sláinte can help make those labels easier to understand.</p>
      </Block>

      <Block tone="surface" title="Supplements are not medicines">
        <p>Food supplements are regulated as food products, not as medicines.</p>
        <p>They should not be presented as products that prevent, treat or cure disease.</p>
        <p>Sláinte follows the same principle.</p>
      </Block>

      <Block title="Choose with context">
        <p>The right supplement depends on the person, the product and the reason for using it.</p>
        <p>Sláinte can explain the product.</p>
        <p>It cannot determine whether a supplement is medically appropriate for you.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Vitamins", to: "/supplements/vitamins" },
          { label: "Minerals", to: "/supplements/minerals" },
          { label: "Protein Powder", to: "/supplements/protein-powder" },
          { label: "Creatine", to: "/supplements/creatine" },
          { label: "Supplement Guide", to: "/learn/supplements" },
          { label: "Supplement Comparisons", to: "/compare/supplements" },
        ]}
      />

      <Disclaimer>
        Sláinte provides information about products. It does not provide medical advice, diagnosis or
        treatment.
      </Disclaimer>

      <PageCta title="Know what's inside your supplements." />
    </PageShell>
  );
}
