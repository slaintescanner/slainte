import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { pageHead } from "@/lib/seo";

const title = "Family | Sláinte";
const description = "Sláinte for families.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Family", to: "/family" },
];

export const Route = createFileRoute("/family")({
  head: () => ({
    ...pageHead({ title, description, path: "/family" }),
  }),
  component: FamilyPage,
});

function FamilyPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Family"
        intro={<p>Coming soon.</p>}
      />
    </PageShell>
  );
}
