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

const title = "Breakfast Cereal: Nutrition, Sugar and Ingredients | Sláinte";
const description =
  "Compare breakfast cereals by nutrition information, sugar, fibre, ingredients and Sláinte Score.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Food", to: "/food" },
  { label: "Cereal", to: "/food/cereal" },
];

export const Route = createFileRoute("/food/cereal")({
  head: () => ({
    ...pageHead({ title, description, path: "/food/cereal", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Breakfast Cereal", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: CerealPage,
});

function CerealPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Breakfast Cereal"
        lead="The front of the box is not the whole story."
        intro={
          <>
            <p>
              Breakfast cereals can carry claims about whole grains, vitamins, protein, fibre or other
              characteristics.
            </p>
            <p>
              The nutrition declaration and ingredient list provide the context behind those claims.
              Compare sugar, fibre, protein, ingredients and portion size on a consistent per 100 g
              basis.
            </p>
          </>
        }
      />

      <Block tone="card" title="What to compare">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              { title: "Sugar", body: "Look at sugars per 100 g and consider the overall product." },
              {
                title: "Fibre",
                body: "Fibre can be an important part of cereal selection, particularly when comparing grain based products.",
              },
              { title: "Protein", body: "Protein can vary considerably between cereals." },
              {
                title: "Ingredients",
                body: "Ingredients are listed in descending order by weight under EU food labelling rules.",
              },
              {
                title: "Portion size",
                body: "A serving size can make a product look very different from another product. Per 100 g values make comparisons more consistent.",
              },
              {
                title: "Fortification",
                body: "Some cereals add vitamins and minerals. Check the declaration to see what is actually provided.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="A cereal does not have to be perfect">
        <p>Breakfast is part of an overall dietary pattern.</p>
        <p>
          Sláinte helps you understand packaged products without turning one food choice into a
          judgement about your entire diet.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Cereal Comparisons", to: "/compare/cereal" },
          { label: "Protein Bars", to: "/food/protein-bars" },
          { label: "Drinks", to: "/food/drinks" },
          { label: "Nutrition Guide", to: "/learn/nutrition" },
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
