import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { pageHead } from "@/lib/seo";

const title = "Together | Sláinte";
const description = "Sláinte, together.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Together", to: "/together" },
];

export const Route = createFileRoute("/together")({
  head: () => ({
    ...pageHead({ title, description, path: "/together" }),
  }),
  component: TogetherPage,
});

function TogetherPage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="Together"
        intro={<p>Coming soon.</p>}
      />
    </PageShell>
  );
}
