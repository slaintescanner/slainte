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

const title = "Nura Score Explained | What 0 to 100 Means";
const description =
  "Understand what every Nura Score range means and why the score is always shown with context.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Nura Score", to: "/nura-score" },
  { label: "Explained", to: "/nura-score/explained" },
];

export const Route = createFileRoute("/nura-score/explained")({
  head: () => ({
    ...pageHead({ title, description, path: "/nura-score/explained", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Nura Score Explained", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: ScoreExplainedPage,
});

function ScoreExplainedPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Nura Score Explained"
        lead="What does 92 mean?"
        intro={
          <>
            <p>
              A Nura Score is a summary. It helps you understand a product quickly, then decide whether
              you want to look deeper.
            </p>
            <p>
              90 to 100 is excellent, 75 to 89 is good, 50 to 74 is okay and 0 to 49 is poor according
              to the Nura methodology. The explanation beside the number tells you why.
            </p>
          </>
        }
      />

      <Block tone="card" title="The score ranges">
        <div className="pt-6">
          <CardGrid
            columns={2}
            cards={[
              {
                label: "90 to 100",
                title: "Excellent",
                body: "A strong overall profile according to the Nura methodology.",
              },
              {
                label: "75 to 89",
                title: "Good",
                body: "Generally a favourable profile, with some characteristics worth considering.",
              },
              {
                label: "50 to 74",
                title: "Okay",
                body: "A mixed profile. Some characteristics support the score while others reduce it.",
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

      <Block title="Why the explanation matters">
        <p>Two products can receive similar scores for completely different reasons.</p>
        <p>That is why Nura always shows the key factors behind the score.</p>
        <p>For example, 92 out of 100: high protein, low sugar, simple ingredients.</p>
        <p>The explanation makes the number useful.</p>
      </Block>

      <Block tone="surface" title="The score is not a moral judgement">
        <p>Food is not good or bad in the moral sense.</p>
        <p>A lower scoring product can still be something someone chooses to eat.</p>
        <p>The purpose of Nura is information.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Nura Score", to: "/nura-score" },
          { label: "Methodology", to: "/methodology" },
          { label: "How Nura Works", to: "/how-nura-works" },
          { label: "Nura FAQ", to: "/faq" },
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

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
