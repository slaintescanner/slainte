import { createFileRoute } from "@tanstack/react-router";
import { PageCta, PageHero, PageShell, RelatedLinks, Sources } from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";

const title = "Nura FAQ | Frequently Asked Questions";
const description =
  "Answers to common questions about Nura, Nura Scores, scanning, comparisons and product recommendations.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "FAQ", to: "/faq" },
];

const faqs = [
  {
    q: "What is Nura?",
    a: "Nura is a food and supplement information platform designed to help people understand products through scanning, scoring, explanation and comparison.",
  },
  {
    q: "What is the Nura Score?",
    a: "The Nura Score is a 0 to 100 score designed to summarise relevant product information.",
  },
  {
    q: "Does Nura scan the product?",
    a: "Yes. The product experience is designed around scanning packaged food and supplement products.",
  },
  {
    q: "Does Nura tell me what to buy?",
    a: "Nura can highlight better scoring comparable products, but it does not make medical or personalised dietary decisions for you.",
  },
  {
    q: "Is Nura a medical service?",
    a: "No. Nura provides consumer information and product comparisons.",
  },
  {
    q: "How does Nura decide a score?",
    a: "See the Nura Score Methodology page for the scoring framework, data inputs and category specific rules.",
  },
  {
    q: "Can brands pay for a better score?",
    a: "No. Paid placement must never influence a product's Nura Score. If sponsored placements are introduced, they will be clearly labelled and separated from scoring.",
  },
  {
    q: "How often are product scores updated?",
    a: "Scores are updated when relevant product information changes or when Nura updates its methodology. Each product page shows a last checked date.",
  },
  {
    q: "Can I request a product?",
    a: "Yes. A product request flow will be available once the product database supports it.",
  },
];

export const Route = createFileRoute("/faq")({
  head: () => ({
    ...pageHead({ title, description, path: "/faq", type: "article" }),
    scripts: [breadcrumbJsonLd(crumbs), faqJsonLd(faqs)],
  }),
  component: FaqPage,
});

function FaqPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Nura FAQ"
        lead="Everything you might want to ask."
        intro={
          <p>
            Nura is a food and supplement information platform built around scanning, scoring,
            explanation and comparison. It is not a medical service, brands cannot pay for a better
            score, and every score comes with the reasoning behind it.
          </p>
        }
      />

      <Section tone="card">
        <div className="mx-auto max-w-4xl space-y-6">
          {faqs.map((faq, index) => (
            <Reveal key={faq.q} delay={index * 40}>
              <article className="rounded-[2rem] border border-border bg-background px-8 py-10 text-center">
                <h2 className="text-3xl font-extrabold leading-tight text-primary sm:text-4xl">
                  {faq.q}
                </h2>
                <p className="mt-5 text-xl leading-snug text-muted-foreground sm:text-2xl">{faq.a}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <RelatedLinks
        links={[
          { label: "Nura Score", to: "/nura-score" },
          { label: "Methodology", to: "/methodology" },
          { label: "Nutrition FAQs", to: "/learn/faqs" },
          { label: "Contact", to: "/contact" },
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
