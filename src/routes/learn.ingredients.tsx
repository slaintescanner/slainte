import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { articleJsonLd, breadcrumbJsonLd, pageHead } from "@/lib/seo";
import journalIngredients from "@/assets/journal-ingredients.jpg";

const title = "Ingredient Guide | Understand Food and Supplement Ingredients | Sláinte";
const description =
  "Learn what common food and supplement ingredients are, why they are used, and what the evidence says.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Learn", to: "/learn/ingredients" },
  { label: "Ingredient Guide", to: "/learn/ingredients" },
];

export const Route = createFileRoute("/learn/ingredients")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/ingredients", type: "article" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      articleJsonLd({ headline: "Ingredient Guide", description, reviewed: "2026-08-14" }),
    ],
  }),
  component: IngredientGuidePage,
});

function IngredientGuidePage() {
  return (
    <PageShell>
      <PageHero
        h1="Ingredient Guide"
        lead="Ingredients should be understandable."
        intro={
          <>
            <p>Ingredient lists can look intimidating.</p>
            <p>
              Some ingredients are familiar. Others sound technical. Some have multiple names. Some
              are used in tiny amounts, while others are major components of a product. This guide
              explains what common food and supplement ingredients are used for and what is actually
              known about them.
            </p>
          </>
        }
      />

      <div className="mx-auto max-w-4xl px-2 pb-4">
        <img
          src={journalIngredients}
          alt="Illustration of flasks and droppers beside a food jar"
          loading="eager"
          width={1024}
          height={640}
          className="aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
        />
      </div>

      <Block tone="card" title="How Sláinte approaches ingredients">
        <p>An unfamiliar chemical name is not automatically a bad ingredient.</p>
        <p>Likewise, a familiar ingredient is not automatically beneficial.</p>
        <div className="pt-4">
          <Points
            items={[
              "What the ingredient is",
              "Why it is used",
              "Where it commonly appears",
              "What the available evidence says",
              "What limitations or uncertainties exist",
              "How it affects the product assessment, if relevant",
            ]}
          />
        </div>
      </Block>

      <Block title="Ingredient pages answer real questions">
        <div className="pt-4">
          <Points
            items={[
              "What is this ingredient?",
              "Why is it in food or supplements?",
              "Is it safe?",
              "How much is typically used?",
              "Are there recognised concerns?",
              "What does the evidence actually show?",
              "Does Sláinte penalise or reward it, and why?",
            ]}
          />
        </div>
      </Block>

      <Block tone="surface" title="No fear based ingredient scoring">
        <p>
          Sláinte never implies that an ingredient is dangerous simply because it has a long name or an
          E number.
        </p>
        <p>The guide explains context.</p>
      </Block>

      <Block title="Ingredients we plan to cover">
        <div className="pt-4">
          <Points
            items={[
              "Maltodextrin",
              "Sucralose",
              "Whey protein",
              "Creatine monohydrate",
              "Citric acid",
              "Lecithin",
              "Stevia",
              "Caffeine",
            ]}
          />
        </div>
        <p className="pt-6">
          Each ingredient gets a page only when Sláinte has enough useful information to make it
          genuinely valuable.
        </p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Nutrition Guide", to: "/learn/nutrition" },
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
          { label: "Nutrition FAQs", to: "/learn/faqs" },
          { label: "Methodology", to: "/methodology" },
        ]}
      />

      <Sources
        reviewed="August 2026"
        sources={[
          {
            label: "EU food additives database",
            href: "https://food.ec.europa.eu/food-safety/food-improvement-agents/additives_en",
          },
          {
            label: "EFSA opinions on food additives and novel foods",
            href: "https://www.efsa.europa.eu/en/topics/topic/food-additives",
          },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
