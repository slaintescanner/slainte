import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
  Disclaimer,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "How Sláinte Works | Scan Food and Supplements";
const description =
  "Sláinte scans food and supplements, gives them a simple 0 to 100 score, explains the result, and helps you compare products.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "How Sláinte Works", to: "/how-slainte-works" },
];

export const Route = createFileRoute("/how-slainte-works")({
  head: () => ({
    ...pageHead({ title, description, path: "/how-slainte-works" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: HowSláinteWorksPage,
});

function HowSláinteWorksPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="How Sláinte Works"
        lead="One scan. One score. A clearer answer."
        intro={
          <>
            <p>Sláinte makes food and supplement labels easier to understand.</p>
            <p>
              Scan a product and Sláinte turns the information on the label into a simple Sláinte Score
              from 0 to 100. Then it explains what is driving the score, so you are not left staring
              at a list of ingredients wondering what matters.
            </p>
          </>
        }
      />

      <Block tone="card" title="Labels compete for your attention">
        <p>
          Food labels contain useful information, but they are not always easy to interpret quickly.
          Nutrition declarations, ingredient lists, serving sizes, additives, claims and percentages
          can all compete for attention.
        </p>
        <p>Sláinte brings the relevant information together.</p>
        <div className="pt-6">
          <CardGrid
            columns={4}
            cards={[
              {
                label: "01",
                title: "Scan",
                body: "Point your phone at a food or supplement product. Sláinte reads the product information and identifies what is needed to evaluate it.",
              },
              {
                label: "02",
                title: "Score",
                body: "Sláinte gives the product a score from 0 to 100. It is a quick starting point, not a replacement for your judgement.",
              },
              {
                label: "03",
                title: "Understand",
                body: "Sláinte explains what is behind the score, such as protein, sugar or ingredient complexity.",
              },
              {
                label: "04",
                title: "Compare",
                body: "A score becomes more useful with something to compare it with. Sláinte puts similar products side by side.",
              },
            ]}
          />
        </div>
      </Block>

      <Block title="A score is not the whole story">
        <p>
          A single number can be useful because it makes comparison faster. It can also hide nuance
          if it is treated as a complete definition of a food.
        </p>
        <p>Sláinte therefore pairs the score with an explanation.</p>
        <p>The goal is not to tell you what you must eat. The goal is to make the information easier to understand.</p>
      </Block>

      <Block tone="surface" title="What Sláinte is designed to help with">
        <Points
          items={[
            "Food labels",
            "Ingredient lists",
            "Protein and nutrition comparisons",
            "Supplement labels",
            "Product comparisons",
            "Understanding unfamiliar ingredients",
            "Finding a better option within the same category",
          ]}
        />
      </Block>

      <Block title="What Sláinte does not do">
        <p>Sláinte is not a doctor, dietitian or medical diagnostic tool.</p>
        <p>
          A Sláinte Score is not a diagnosis, treatment recommendation or guarantee that a product is
          suitable for a particular person.
        </p>
        <p>
          People have different nutritional needs, allergies, medical conditions, goals and
          preferences.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Sláinte Score", to: "/slainte-score" },
          { label: "Scan Products", to: "/scan" },
          { label: "Compare Products", to: "/compare" },
          { label: "Methodology", to: "/methodology" },
          { label: "Food", to: "/food" },
          { label: "Supplements", to: "/supplements" },
        ]}
      />

      <Disclaimer>
        Sláinte's output is informational. It is not medical advice and does not account for every
        individual's health needs.
      </Disclaimer>

      <PageCta title="Know what's inside." copy="Scan a product and see what Sláinte finds." />
    </PageShell>
  );
}
