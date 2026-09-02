import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { pageHead } from "@/lib/seo";

const title = "How to use Sláinte";
const description = "Learn how to scan food and supplements with Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "How to use", to: "/how-to-use" },
];

export const Route = createFileRoute("/how-to-use")({
  head: () => ({
    ...pageHead({ title, description, path: "/how-to-use" }),
  }),
  component: HowToUsePage,
});

function HowToUsePage() {
  return (
    <PageShell>
      <PageHero
        crumbs={crumbs}
        h1="How to use Sláinte"
        intro={<p>Coming soon.</p>}
      />
    </PageShell>
  );
}
