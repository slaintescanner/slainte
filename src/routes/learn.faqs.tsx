import { createFileRoute } from "@tanstack/react-router";
import {
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
  Sources,
} from "@/components/nura/page-shell";
import { Reveal, Section } from "@/components/nura/section";
import { breadcrumbJsonLd, faqJsonLd, pageHead } from "@/lib/seo";
import journalIrish from "@/assets/journal-irish.jpg";

const title = "Nutrition FAQs | Food and Supplement Questions Answered | Sláinte";
const description =
  "Clear answers to common questions about food labels, nutrition, ingredients, supplements and product comparisons.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Learn", to: "/learn/faqs" },
  { label: "Nutrition FAQs", to: "/learn/faqs" },
];

const faqs = [
  {
    q: "What should I look at first on a food label?",
    a: "Start with the serving information, then look at the nutrition declaration and ingredient list. Comparing products on a consistent basis, especially per 100 g or 100 ml where appropriate, can make differences easier to see.",
  },
  {
    q: "Is a high protein product automatically healthy?",
    a: "No. Protein is one part of a product's nutritional profile. A product can contain a lot of protein while also containing high amounts of sugar, saturated fat, salt or other ingredients.",
  },
  {
    q: "Is sugar always bad?",
    a: "No. Sugar occurs naturally in foods such as fruit and milk, and can also be added during processing. The context, amount and overall dietary pattern matter.",
  },
  {
    q: "Are ingredients with complicated names bad?",
    a: "No. Ingredient names often reflect their chemical or functional identity. An unfamiliar name is not enough to determine whether an ingredient is beneficial, neutral or problematic.",
  },
  {
    q: "Are supplements necessary?",
    a: "Not for everyone. Whether a supplement is appropriate depends on diet, individual needs, life stage and other circumstances. Supplements can be useful in specific situations, but they should not replace a varied diet.",
  },
  {
    q: "Is Sláinte a medical tool?",
    a: "No. Sláinte is a consumer information and product comparison tool. It does not diagnose conditions or provide medical treatment.",
  },
  {
    q: "Does a Sláinte Score tell me what I should eat?",
    a: "No. The score is designed to help you understand and compare products. Your overall diet, preferences and individual circumstances matter.",
  },
  {
    q: "Can I trust a product claim on the front of a pack?",
    a: "Claims can provide useful information, but in the EU nutrition and health claims are regulated and must meet specific conditions. The ingredient list and nutrition declaration provide additional context.",
  },
  {
    q: "Why does Sláinte use a 0 to 100 score?",
    a: "A simple score gives you a quick way to compare products. Sláinte pairs that score with an explanation because the number alone is not enough.",
  },
];

export const Route = createFileRoute("/learn/faqs")({
  head: () => ({
    ...pageHead({ title, description, path: "/learn/faqs", type: "article" }),
    scripts: [breadcrumbJsonLd(crumbs), faqJsonLd(faqs)],
  }),
  component: NutritionFaqsPage,
});

function NutritionFaqsPage() {
  return (
    <PageShell>
      <PageHero
        h1="Nutrition FAQs"
        lead="Straight answers, no scare tactics."
        intro={
          <p>
            Common questions about food labels, nutrition, ingredients and supplements, answered in
            plain English. Start with the serving basis on a label, treat any single number as
            context rather than a verdict, and remember that Sláinte is an information tool rather than
            a medical service.
          </p>
        }
      />

      <div className="mx-auto max-w-4xl px-2 pb-4">
        <img
          src={journalIrish}
          alt="Illustration of a supermarket shelf of grocery staples"
          loading="eager"
          width={1024}
          height={640}
          className="aspect-[16/9] w-full rounded-[2rem] border border-border object-cover"
        />
      </div>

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
          { label: "Nutrition Guide", to: "/learn/nutrition" },
          { label: "How to Read a Food Label", to: "/learn/food-labels" },
          { label: "Supplement Guide", to: "/learn/supplements" },
          { label: "Sláinte FAQ", to: "/faq" },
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
            label: "EU register of nutrition and health claims",
            href: "https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register",
          },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
