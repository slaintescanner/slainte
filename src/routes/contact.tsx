import { createFileRoute } from "@tanstack/react-router";
import {
  Disclaimer,
  PageCta,
  PageHero,
  PageShell,
  RelatedLinks,
} from "@/components/nura/page-shell";
import { Section } from "@/components/nura/section";
import { ContactForm } from "@/components/nura/contact-form";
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
              Answer three quick questions below and it lands straight with us — product corrections,
              ingredient questions, feedback, partnership or press enquiries.
            </p>
          </>
        }
      />

      <Section tone="card">
        <ContactForm />
      </Section>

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
