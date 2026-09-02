import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Protein Bars: Nutrition, Ingredients and Scores | Sláinte";
const description =
  "Compare protein bars by protein, sugar, ingredients and other nutrition information with Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Food", to: "/food" },
  { label: "Protein Bars", to: "/food/protein-bars" },
];

export const Route = createFileRoute("/food/protein-bars")({
  head: () => ({
    ...pageHead({ title, description, path: "/food/protein-bars", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Protein Bars", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: ProteinBarsPage,
});

function ProteinBarsPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Protein Bars"
        lead="Protein bars are not all the same."
        intro={
          <>
            <p>
              Protein bars can look similar on the shelf while having very different nutrition
              profiles. Some are primarily protein snacks. Others are closer to confectionery with
              added protein.
            </p>
            <p>
              Compare protein per 100 g, sugar, fibre, fat and the ingredient list, and Sláinte helps
              you see the information behind the packaging.
            </p>
          </>
        }
      />

      <Block tone="card" title="What should you look at in a protein bar?">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                title: "Protein",
                body: "Check how much protein the bar provides per 100 g and per serving.",
              },
              {
                title: "Sugar",
                body: "Sugar content can vary significantly between bars. Check the nutrition declaration rather than relying only on front of pack claims.",
              },
              {
                title: "Fibre",
                body: "Fibre can add useful context to a bar's overall nutrition profile.",
              },
              {
                title: "Fat and saturates",
                body: "Protein bars can contain nuts, chocolate, oils and other fat sources.",
              },
              {
                title: "Ingredients",
                body: "Look at the first ingredients and the overall list to see whether the bar is built from protein sources, grains, nuts, syrups or chocolate.",
              },
              {
                title: "Serving size",
                body: "Two bars can use different serving sizes, so per 100 g values make comparisons more consistent.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="What makes a protein bar good?">
        <p>There is no single answer.</p>
        <p>
          The better question is what this product provides, and what you are getting along with it.
        </p>
        <p>Sláinte's score considers the relevant product information and explains the result.</p>
      </Block>

      <Block tone="surface" title="Compare before you choose">
        <p>A protein bar that scores 63 may look attractive on the front of the pack.</p>
        <p>Another bar might score 91.</p>
        <p>Sláinte's job is to explain the difference.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Protein Bar Comparisons", to: "/compare/protein-bars" },
          { label: "Cereal", to: "/food/cereal" },
          { label: "Drinks", to: "/food/drinks" },
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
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
