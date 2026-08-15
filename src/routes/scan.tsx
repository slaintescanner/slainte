import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  CardGrid,
  Disclaimer,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Scan Food and Supplements | Nura";
const description =
  "Scan food and supplement products with Nura to get a simple score and understand what's inside.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Scan", to: "/scan" },
];

export const Route = createFileRoute("/scan")({
  head: () => ({
    ...pageHead({ title, description, path: "/scan" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: ScanPage,
});

function ScanPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Scan Food and Supplements"
        lead="Point your phone. Know what's inside."
        intro={
          <>
            <p>Food and supplement labels contain a lot of information.</p>
            <p>Nura is designed to make that information easier to use.</p>
            <p>
              Scan a product and get a Nura Score from 0 to 100, followed by a simple explanation of
              what is driving the result.
            </p>
          </>
        }
      />

      <Block tone="card" title="What can you scan?">
        <p>Nura is designed for packaged food and supplement products, including:</p>
        <div className="pt-4">
          <Points
            items={[
              "Protein bars",
              "Cereals",
              "Drinks",
              "Protein powders",
              "Vitamins",
              "Minerals",
              "Creatine",
              "Other packaged foods and supplements",
            ]}
          />
        </div>
      </Block>

      <Block title="What happens after a scan?">
        <div className="pt-6">
          <CardGrid
            columns={4}
            cards={[
              {
                title: "The product",
                body: "Nura identifies the product and the information available from its label.",
              },
              { title: "The score", body: "You receive a Nura Score from 0 to 100." },
              {
                title: "The explanation",
                body: "Nura highlights the characteristics that matter to the result.",
              },
              {
                title: "The comparison",
                body: "Where comparable products are available, Nura can show how the product compares with alternatives.",
              },
            ]}
          />
        </div>
      </Block>

      <Block tone="surface" title="Why scanning is useful">
        <p>The point is not that every label is impossible to read.</p>
        <p>
          The point is that most people do not want to spend five minutes analysing a label every
          time they buy a snack.
        </p>
        <p>Nura makes the first pass faster.</p>
      </Block>

      <Block title="Designed for real shopping">
        <p>Nura should work when you are:</p>
        <div className="pt-4">
          <Points
            items={[
              "Standing in a supermarket aisle",
              "Comparing two protein bars",
              "Choosing a breakfast cereal",
              "Looking at a new supplement",
              "Checking an unfamiliar ingredient",
              "Trying to understand a product claim",
            ]}
          />
        </div>
      </Block>

      <RelatedLinks
        links={[
          { label: "How Nura Works", to: "/how-nura-works" },
          { label: "Nura Score", to: "/nura-score" },
          { label: "Compare Products", to: "/compare" },
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
        ]}
      />

      <Disclaimer>
        Nura's output is informational. It is not medical advice and does not account for every
        individual's health needs.
      </Disclaimer>

      <PageCta title="Scan. Score. Understand." />
    </PageShell>
  );
}
