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

const title = "Drinks: Sugar, Ingredients and Nutrition | Sláinte";
const description =
  "Understand and compare packaged drinks by sugar, energy, ingredients and Sláinte Score.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Food", to: "/food" },
  { label: "Drinks", to: "/food/drinks" },
];

export const Route = createFileRoute("/food/drinks")({
  head: () => ({
    ...pageHead({ title, description, path: "/food/drinks", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Drinks", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: DrinksPage,
});

function DrinksPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Drinks"
        lead="Drinks can look simple. Their labels are not always."
        intro={
          <>
            <p>
              Soft drinks, energy drinks, flavoured waters, protein drinks and other packaged
              beverages can have very different nutritional profiles.
            </p>
            <p>
              Check sugar and energy in the nutrition declaration, confirm how many servings the
              container holds, then read the ingredient list. Sláinte helps you see the differences.
            </p>
          </>
        }
      />

      <Block tone="card" title="What matters?">
        <div className="pt-6">
          <CardGrid
            columns={2}
            cards={[
              {
                title: "Sugar",
                body: 'Check the nutrition declaration rather than relying only on words such as "natural" or "light".',
              },
              { title: "Energy", body: "Calories can vary widely between drinks." },
              {
                title: "Serving size",
                body: "A bottle or can may contain more than one serving depending on the product.",
              },
              {
                title: "Ingredients",
                body: "Look at the ingredient list to understand sweeteners, flavours, juices, acids and other components.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="Compare similar drinks">
        <p>Sláinte comparisons should focus on meaningful alternatives.</p>
        <p>
          For example, compare two energy drinks or two protein drinks rather than comparing an energy
          drink with a bottle of water.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Drink Comparisons", to: "/compare/drinks" },
          { label: "Protein Bars", to: "/food/protein-bars" },
          { label: "Cereal", to: "/food/cereal" },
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

      <PageCta title="Compare drinks." />
    </PageShell>
  );
}
