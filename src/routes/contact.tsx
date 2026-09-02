import { createFileRoute } from "@tanstack/react-router";
import {
  Block,
  Disclaimer,
  PageCta,
  PageHero,
  PageShell,
  Points,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Contact Sláinte";
const description = "Contact Sláinte with product questions, corrections, feedback or partnership enquiries.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Contact", to: "/contact" },
];

export const Route = createFileRoute("/contact")({
  head: () => ({
    ...pageHead({ title, description, path: "/contact" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Contact Sláinte"
        lead="Have a question?"
        intro={
          <>
            <p>We want Sláinte to be useful, accurate and easy to understand.</p>
            <p>
              Email{" "}
              <a
                href="mailto:hello@nura.app"
                className="font-bold text-primary underline underline-offset-4"
              >
                hello@nura.app
              </a>{" "}
              with product corrections, ingredient questions, feedback, product requests, partnership
              enquiries, press enquiries or anything else.
            </p>
          </>
        }
      />

      <Block tone="card" title="What to get in touch about">
        <Points
          items={[
            "Product corrections",
            "Ingredient questions",
            "Feedback",
            "Product requests",
            "Partnership enquiries",
            "Press enquiries",
            "General questions",
          ]}
        />
      </Block>

      <Block title="Product corrections">
        <p>If a product label has changed, tell us. Include:</p>
        <div className="pt-4">
          <Points
            items={[
              "Product name",
              "Brand",
              "Country",
              "What changed",
              "Photograph of the current label if possible",
            ]}
          />
        </div>
      </Block>

      <Disclaimer>
        Please do not send medical records, sensitive health information or private medical details. For
        medical questions, speak to an appropriate healthcare professional.
      </Disclaimer>

      <RelatedLinks
        links={[
          { label: "About Sláinte", to: "/about" },
          { label: "Sláinte FAQ", to: "/faq" },
          { label: "Methodology", to: "/methodology" },
        ]}
      />

      <PageCta title="Know what's inside." />
    </PageShell>
  );
}
