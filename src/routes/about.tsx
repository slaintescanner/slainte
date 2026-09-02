import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "About Sláinte | Making Food Labels Easier to Understand";
const description =
  "Sláinte helps people understand food and supplement labels through simple scores, explanations and product comparisons.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
];

export const Route = createFileRoute("/about")({
  head: () => ({
    ...pageHead({ title, description, path: "/about" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="About Sláinte"
        lead="Know what's inside."
        intro={
          <>
            <p>
              We built Sláinte around a simple idea. Food and supplement labels contain useful
              information, but most people do not want to become nutrition experts just to decide what
              to put in their basket.
            </p>
            <p>Sláinte turns product information into something easier to understand.</p>
          </>
        }
      />

      <Block tone="card" title="One scan. One score. More context.">
        <p>Scan a product.</p>
        <p>Get a score.</p>
        <p>Understand why.</p>
        <p>Compare it with alternatives.</p>
        <p>That is the experience we are building.</p>
      </Block>

      <Block title="Sláinte is not here to tell you what to eat">
        <p>Food is personal.</p>
        <p>
          Taste matters. Budget matters. Culture matters. Allergies matter. Dietary needs matter.
          Convenience matters.
        </p>
        <p>Sláinte does not try to reduce all of that to one rule.</p>
        <p>Instead, it gives you clearer information so you can make your own decision.</p>
      </Block>

      <Block tone="surface" title="We believe explanations matter">
        <p>A score without context is just another number.</p>
        <p>That is why Sláinte shows the factors behind the result.</p>
      </Block>

      <Block title="Evidence over fear">
        <Points
          items={[
            "Unfamiliar ingredients are not automatically bad",
            "One nutrient cannot define an entire food",
            "Supplements are products, not miracles",
            "Clearer information beats scare tactics",
          ]}
        />
      </Block>

      <RelatedLinks
        links={[
          { label: "How Sláinte Works", to: "/how-slainte-works" },
          { label: "Sláinte Score", to: "/slainte-score" },
          { label: "Methodology", to: "/methodology" },
          { label: "Contact", to: "/contact" },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
