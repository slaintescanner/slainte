import { createFileRoute } from "@tanstack/react-router";
import { Block, PageHero, PageShell, RelatedLinks } from "@/components/nura/page-shell";
import { breadcrumbJsonLd, pageHead } from "@/lib/seo";

const title = "Cookie Policy | Nura";
const description =
  "How Nura uses cookies and similar technologies on this website, and how to control them.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Cookies", to: "/cookies" },
];

export const Route = createFileRoute("/cookies")({
  head: () => ({
    ...pageHead({ title, description, path: "/cookies" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: CookiesPage,
});

function CookiesPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Cookie Policy"
        lead="Placeholder policy pending legal review."
        intro={
          <p>
            This page explains, in outline, how Nura uses cookies and similar technologies. The final
            wording will be reviewed by a qualified adviser before launch.
          </p>
        }
      />

      <Block tone="card" title="What we use today">
        <p>
          The waitlist form requires only the technical storage needed to load the site and submit your
          email address.
        </p>
        <p>
          If analytics or marketing cookies are introduced, this page will list them along with their
          purpose and duration, and consent will be requested where required.
        </p>
      </Block>

      <Block title="Controlling cookies">
        <p>
          You can clear or block cookies in your browser settings. Blocking essential storage may stop
          parts of the site from working.
        </p>
        <p>Questions about this policy can be sent to hello@nura.app.</p>
      </Block>

      <RelatedLinks
        links={[
          { label: "Privacy", to: "/privacy" },
          { label: "Terms", to: "/terms" },
          { label: "Contact", to: "/contact" },
        ]}
      />
    </PageShell>
  );
}
