import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { pageHead } from "@/lib/seo";

const title = "Sovereignty | Sláinte";
const description = "Food sovereignty and Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Sovereignty", to: "/sovereignty" },
];

export const Route = createFileRoute("/sovereignty")({
  head: () => ({
    ...pageHead({ title, description, path: "/sovereignty" }),
  }),
  component: SovereigntyPage,
});

function SovereigntyPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Sovereignty"
        intro={<p>Coming soon.</p>}
      />
    </PageShell>
  );
}
