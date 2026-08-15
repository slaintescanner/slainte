import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Nura Score | A Simple 0 to 100 Food and Supplement Score";
const description =
  "Learn what the Nura Score means, how it works, and why Nura combines a simple score with an explanation.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Nura Score", to: "/nura-score" },
];

export const Route = createFileRoute("/nura-score/")({
  head: () => ({
    ...pageHead({ title, description, path: "/nura-score" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: NuraScorePage,
});

function NuraScorePage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Nura Score"
        lead="A score you can understand."
        intro={
          <>
            <p>The Nura Score turns product information into a simple score from 0 to 100.</p>
            <p>
              The purpose is straightforward: make it easier to understand a product at a glance,
              then give you enough context to decide whether you want to look closer.
            </p>
          </>
        }
      />

      <Block tone="card" title="What does a Nura Score mean?">
        <p>The score is a summary of the product information Nura evaluates.</p>
        <p>
          Higher scores indicate a stronger overall nutritional profile according to Nura's
          methodology. Lower scores indicate more characteristics that reduce the score.
        </p>
        <p>The score is not a universal definition of good or bad food.</p>
        <p>A product can be useful for one person and unsuitable for another.</p>
      </Block>

      <Block title="Score ranges">
        <div className="pt-6">
          <CardGrid
            columns={4}
            cards={[
              {
                label: "90 to 100",
                title: "Excellent",
                body: "A strong overall profile according to Nura's scoring methodology.",
              },
              {
                label: "75 to 89",
                title: "Good",
                body: "A generally favourable profile with some areas worth understanding.",
              },
              {
                label: "50 to 74",
                title: "Okay",
                body: "A mixed profile. Some characteristics may work in its favour while others reduce the score.",
              },
              {
                label: "0 to 49",
                title: "Poor",
                body: "A weaker overall profile according to the Nura methodology.",
              },
            ]}
          />
        </div>
      </Block>

      <Block tone="surface" title="Why does Nura use a score?">
        <p>Nutrition information can be difficult to compare quickly.</p>
        <p>A score gives you an immediate signal. The important part is what comes next.</p>
        <p>
          Nura explains the score so you can understand the product rather than simply accepting a
          number.
        </p>
      </Block>

      <Block title="The score should always have context">
        <p>Nura does not want to create another black box health rating.</p>
        <p>The score is therefore presented alongside the factors that influence it, for example:</p>
        <p className="font-bold text-primary">Protein: High. Sugar: Low. Ingredients: Simple.</p>
        <p>Those signals help explain the number.</p>
      </Block>

      <Block tone="card" title="A score is a starting point">
        <p>Think of the Nura Score as a shortcut into the information on the label.</p>
        <p>
          It is not a substitute for professional advice, individual nutritional requirements or
          common sense.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Methodology", to: "/methodology" },
          { label: "Nura Score Explained", to: "/nura-score/explained" },
          { label: "How Nura Works", to: "/how-nura-works" },
          { label: "Compare Products", to: "/compare" },
        ]}
      />

      <PageCta title="Scan something. See the score. Understand why." />
    </PageShell>
  );
}
