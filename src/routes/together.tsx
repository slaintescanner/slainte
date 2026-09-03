import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { pageHead } from "@/lib/seo";

const title = "Media | Sláinte";
const description = "Sláinte media.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Media", to: "/together" },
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
        h1="Media"
        intro={<p>Coming soon.</p>}
      />
    </PageShell>
  );
}
