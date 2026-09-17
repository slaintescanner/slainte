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
import journalLabels from "@/assets/journal-labels.jpg";

const title = "How to Read a Food Label | Sláinte";
const description =
  "Learn how to read a food label, including serving size, calories, fat, saturates, carbohydrate, sugars, protein, fibre and salt.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Learn", to: "/learn/food-labels" },
  { label: "Food Label Guide", to: "/learn/food-labels" },
];

export const Route = createFileRoute("/learn/food-labels")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/food-labels", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "How to Read a Food Label", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: FoodLabelGuidePage,
});

function FoodLabelGuidePage() {
  return (
    <PageShell>
      <PageHero
        h1="How to Read a Food Label"
        lead="The label tells you more than the front of the pack."
        intro={
          <>
            <p>
              Food packaging is designed to attract attention. The nutrition declaration and
              ingredient list tell you what is actually in the product.
            </p>
            <p>
              In the EU, most prepacked foods must provide a nutrition declaration containing energy,
              fat, saturates, carbohydrate, sugars, protein and salt. Start with the serving basis,
              read the declaration, then read the ingredients in order.
            </p>
          </>
        }
      />

      <div className="mx-auto max-w-4xl px-2 pb-4">
        <img
          src={journalLabels}
          alt="Illustration of a food packet's nutrition label under a magnifying glass"
          loading="eager"
          width={1024}
          height={640}
          className="aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
        />
      </div>

      <Block tone="card" title="Start with the serving information">
        <p>First check whether the numbers are given per 100 g, per 100 ml, per serving, or both.</p>
        <p>
          In the EU, mandatory nutrition information is generally expressed per 100 g or 100 ml. Per
          portion information can also be provided.
        </p>
        <p>This matters because two products can use different serving sizes.</p>
      </Block>

      <Block title="Look at the nutrition declaration">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              { title: "Energy", body: "Usually shown in kilojoules and kilocalories." },
              { title: "Fat", body: "Check total fat and saturated fat separately." },
              {
                title: "Carbohydrate",
                body: "Carbohydrate includes sugars. The label separately identifies sugars.",
              },
              {
                title: "Sugars",
                body: "The declaration reports sugars, while the ingredient list shows which ingredients contribute to the product.",
              },
              {
                title: "Protein",
                body: "Shown as grams per 100 g or 100 ml and may also be shown per portion.",
              },
              {
                title: "Salt",
                body: "EU nutrition declarations use salt rather than sodium as the mandatory figure.",
              },
            ]}
          />
        </div>
      </Block>

      <Block tone="surface" title="Then read the ingredients">
        <p>Ingredients are listed in descending order by weight under EU food labelling rules.</p>
        <p>
          This makes the ingredient list useful for understanding the basic composition of the
          product.
        </p>
      </Block>

      <Block title="Do not stop at one number">
        <p>A product with more protein is not automatically better.</p>
        <p>A product with less sugar is not automatically better.</p>
        <p>The useful question is how the different pieces of information fit together.</p>
        <p>Sláinte brings the relevant information together, scores it, and explains the result.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Nutrition Guide", to: "/learn/nutrition" },
          { label: "Ingredient Guide", to: "/learn/ingredients" },
          { label: "Nutrition FAQs", to: "/learn/faqs" },
          { label: "Scan Products", to: "/scan" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "European Commission food labelling guidance",
            href: "https://food.ec.europa.eu/food-safety/labelling-and-nutrition/food-information-consumers-legislation_en",
          },
          {
            label: "Regulation (EU) No 1169/2011",
            href: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32011R1169",
          },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
