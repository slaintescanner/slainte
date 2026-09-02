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

const title = "Creatine Supplements: What to Look For on the Label | Sláinte";
const description =
  "Learn what creatine is, how creatine supplements are labelled, and what to compare when choosing a creatine product.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Supplements", to: "/supplements" },
  { label: "Creatine", to: "/supplements/creatine" },
];

export const Route = createFileRoute("/supplements/creatine")({
  head: () => ({
    ...pageHead({ title, description, path: "/supplements/creatine", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Creatine", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CreatinePage,
});

function CreatinePage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Creatine"
        lead="Creatine is one of the most studied sports supplements."
        intro={
          <>
            <p>
              Creatine is a naturally occurring compound involved in energy production in muscle.
              Research has investigated creatine supplementation extensively, particularly alongside
              resistance training and short duration high intensity exercise.
            </p>
            <p>
              When comparing products, check the creatine form, the amount per recommended serving,
              the serving size, the additional ingredients and the label warnings.
            </p>
          </>
        }
      />

      <Block tone="card" title="What is creatine monohydrate?">
        <p>Creatine monohydrate is a common form of creatine used in supplements.</p>
        <p>
          When comparing products, start by checking exactly what the product contains and how much is
          provided per recommended serving.
        </p>
      </Block>

      <Block title="What should you look for?">
        <Points
          items={[
            "Creatine form",
            "Amount per serving",
            "Serving size",
            "Additional ingredients",
            "Flavourings or sweeteners",
            "Product instructions",
            "Warnings and other label information",
          ]}
        />
      </Block>

      <Block tone="surface" title="Creatine is not a magic shortcut">
        <p>
          Evidence suggests creatine supplementation can improve strength and power outcomes in some
          exercise contexts, particularly when combined with training. Results are not identical for
          everyone and evidence should be interpreted in context.
        </p>
        <p>
          Sláinte explains the evidence without making personal medical or performance guarantees.
        </p>
      </Block>

      <Disclaimer>
        Sláinte provides product information and comparisons. It does not diagnose conditions or provide
        medical advice.
      </Disclaimer>

      <RelatedLinks
        links={[
          { label: "Protein Powder", to: "/supplements/protein-powder" },
          { label: "Vitamins", to: "/supplements/vitamins" },
          { label: "Minerals", to: "/supplements/minerals" },
          { label: "Supplement Guide", to: "/learn/supplements" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "NIH Office of Dietary Supplements exercise and performance supplements",
            href: "https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-Consumer/",
          },
          {
            label: "EFSA opinion on creatine and exercise",
            href: "https://www.efsa.europa.eu/en/efsajournal/pub/2303",
          },
        ]}
      />

      <PageCta title="Compare creatine products." />
    </PageShell>
  );
}
