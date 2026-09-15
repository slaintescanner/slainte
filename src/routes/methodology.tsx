import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { Scale } from "lucide-react";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Sláinte Score Methodology | How Sláinte Scores Food and Supplements";
const description =
  "Learn how the Sláinte Score works, what information it uses, how category differences are handled and why the score includes an explanation.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Methodology", to: "/methodology" },
];

export const Route = createFileRoute("/methodology")({
  head: () => ({
    ...pageHead({ title, description, path: "/methodology", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Sláinte Score Methodology", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: MethodologyPage,
});

function MethodologyPage() {
  return (
    <PageShell>
      <PageHero
        h1="Sláinte Score Methodology"
        lead="How Sláinte turns product information into a score."
        intro={
          <>
            <p>
              The Sláinte Score summarises product information in a way that is easy to understand and
              compare. The methodology is always published so you can see what the score is built on.
            </p>
            <p>
              Sláinte scores information traceable to the label, applies category specific logic, weighs
              multiple factors rather than one nutrient, explains every result, and avoids implying
              more precision than the data supports.
            </p>
          </>
        }
      />

      <Block tone="card" title="The principles">
        <div className="pt-6">
          <CardGrid
            columns={3}
            cards={[
              {
                label: "01",
                title: "Use product information",
                body: "Sláinte scores information that can be traced to the product label or another clearly identified data source.",
              },
              {
                label: "02",
                title: "Compare appropriate products",
                body: "A protein bar and a breakfast cereal do not serve the same role, so category specific logic matters.",
              },
              {
                label: "03",
                title: "Consider multiple factors",
                body: "The score is not driven by a single nutrient. Protein, fibre, sugar, saturated fat, salt, energy and ingredient characteristics all contribute.",
              },
              {
                label: "04",
                title: "Explain the result",
                body: "Every score is accompanied by a human readable explanation of why the product scored the way it did.",
              },
              {
                label: "05",
                title: "Avoid false precision",
                body: "A score of 81 versus 82 can imply more precision than the data supports, so small differences are not presented as meaningful.",
              },
              {
                label: "06",
                title: "Publish the weighting",
                body: "The exact weighting is published on this page once the methodology is final.",
              },
            ]}
          />
        </div>
      </Block>

      <Block tone="card" title="Methodology in the open">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-background px-6 py-14 sm:px-10 sm:py-20">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-risk-high/10 blur-3xl" />
          <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-risk-free/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl text-center">
            <Scale className="mx-auto h-10 w-10 text-accent-foreground" aria-hidden />
            <p className="mx-auto mt-5 max-w-2xl text-base leading-snug text-muted-foreground sm:text-lg">
              We don't hide the formula. Our scoring combines nutritional quality, ingredient risk, processing indicators, and category-specific guardrails. If you think we've got something wrong, we want to know.
            </p>
          </div>
        </div>
      </Block>

      <Block title="What the score does not mean">
        <Points
          items={[
            "Not a medical assessment",
            "Not a diagnosis",
            "Not a personalised diet plan",
            "Not a guarantee of healthfulness",
            "Not a substitute for professional nutrition advice",
            "Not a statement that a food is universally good or bad",
          ]}
        />
      </Block>

      <Block tone="surface" title="Methodology versioning">
        <p>Every scoring methodology update carries a version, a published date and a last updated date.</p>
        <p>
          If a scoring change materially changes existing scores, historical methodology information is
          retained where practical.
        </p>
        <p>Methodology version: 0.9. Published August 2026. Last updated August 2026.</p>
      </Block>

      <Block title="Transparency">
        <p>
          Sláinte publishes a clear explanation of its data sources, category rules and scoring logic, and
          updates it as the methodology develops.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Sláinte Score", to: "/slainte-score" },
          { label: "Sláinte Score Explained", to: "/slainte-score/explained" },
          { label: "How Sláinte Works", to: "/how-slainte-works" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "Regulation (EU) No 1169/2011 on food information to consumers",
            href: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32011R1169",
          },
          {
            label: "EFSA dietary reference values",
            href: "https://www.efsa.europa.eu/en/topics/topic/dietary-reference-values",
          },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
