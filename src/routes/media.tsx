import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";
import { BookOpen, ArrowRight, Tag, Mail } from "lucide-react";
import journalLabels from "@/assets/journal-labels.jpg";
import journalIngredients from "@/assets/journal-ingredients.jpg";
import journalIrish from "@/assets/journal-irish.jpg";
import journalMethod from "@/assets/journal-method.jpg";

const title = "Media: the Sláinte Journal";
const description =
  "Latest posts on ingredients, decoding labels, Irish products, and what's coming next from Sláinte.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Media", to: "/media" },
];

const posts = [
  {
    label: "Labels",
    title: "How to read a food label without a chemistry degree",
    body: "Serving sizes, % RI, ingredient order, and the additives hiding behind friendly names. A five-minute guide to decoding the back of any packet.",
    to: "/learn/food-labels",
    image: journalLabels,
    alt: "Illustration of a food packet's nutrition label under a magnifying glass",
  },
  {
    label: "Ingredients",
    title: "Additives: what 'natural flavouring' really means",
    body: "Why 'natural' doesn't always mean harmless, how E-numbers are classified, and which additives regularly show up in Irish supermarket products.",
    to: "/learn/ingredients",
    image: journalIngredients,
    alt: "Illustration of flasks and droppers beside a food jar",
  },
  {
    label: "Irish products",
    title: "The Irish supermarket brands worth knowing",
    body: "From own-brand staples to smaller Irish producers, the products that consistently score well on Sláinte — and a few that don't.",
    to: "/learn/faqs",
    image: journalIrish,
    alt: "Illustration of a supermarket shelf of grocery staples",
  },
  {
    label: "Methodology",
    title: "How the Sláinte Score is calculated",
    body: "The full breakdown of nutrition, ingredients, processing, category guardrails, and why a donut will almost never be 'good' for you.",
    to: "/methodology",
    image: journalMethod,
    alt: "Illustration of a score dial with bar chart shapes and an apple",
  },
];

const coming = [
  "Supplements: when a multivitamin is worth it",
  "Cosmetics: what BHT, parabens and phenoxyethanol actually do",
  "The truth about 'high protein' snacks",
  "How we verify products that aren't in any database",
];

export const Route = createFileRoute("/media")({
  head: () => ({
    ...pageHead({ title, description, path: "/media" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: MediaPage,
});

const filters = ["All", ...Array.from(new Set(posts.map((post) => post.label)))];

function MediaPage() {
  const [active, setActive] = useState("All");
  const visible = active === "All" ? posts : posts.filter((post) => post.label === active);

  return (
    <PageShell>
      <PageHero
        className="pb-10 sm:pb-12"
        h1="The Sláinte Journal"
        lead="Plain-language guides to the stuff on your shelves."
        intro={
          <>
            <p>
              We write about ingredients, labels, Irish products, and the gaps between what brands claim and what they actually put inside. No jargon, no fear-mongering, no paid placements.
            </p>
          </>
        }
      />

      <Section className="pt-4 sm:pt-6">
        <div className="mb-8 border-b border-border">
          <div className="-mb-px flex flex-wrap items-center gap-x-7 gap-y-3">
            {filters.map((filter) => {
              const isActive = filter === active;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActive(filter)}
                  aria-pressed={isActive}
                  className={`border-b-2 pb-3 text-xs font-extrabold uppercase tracking-[0.2em] transition-colors ${
                    isActive
                      ? "border-accent-foreground text-accent-foreground"
                      : "border-transparent text-muted-foreground hover:text-primary"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {visible.map((post, index) => (
            <Reveal key={post.to} delay={index * 60}>
              <Link
                to={post.to}
                className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-border bg-card pb-10 text-center transition-colors hover:border-accent-foreground/50 hover:bg-surface"
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  loading="lazy"
                  width={1024}
                  height={640}
                  className="aspect-[16/10] w-full object-cover"
                />
                <p className="mt-8 px-8 text-xs font-extrabold uppercase tracking-[0.3em] text-accent-foreground/70">{post.label}</p>
                <h3 className="mt-3 px-8 text-xl font-extrabold leading-tight text-primary group-hover:text-accent-foreground sm:text-2xl">
                  {post.title}
                </h3>
                <p className="mt-4 px-8 text-sm leading-snug text-muted-foreground sm:text-base">{post.body}</p>
                <span className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-bold text-primary group-hover:text-accent-foreground">
                  Read post <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild variant="outline" className="h-12 rounded-full px-7 text-sm font-bold">
            <Link to="/methodology" className="inline-flex items-center gap-2">
              Read the methodology <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        </div>
      </Section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="rounded-[2rem] border border-border bg-card px-6 py-10 sm:px-10">
              <BookOpen className="h-10 w-10 text-accent-foreground" aria-hidden />
              <h2 className="mt-5 text-3xl font-extrabold text-primary sm:text-4xl">Coming next</h2>
              <p className="mt-4 text-base leading-snug text-muted-foreground sm:text-lg">
                We're working through the topics that come up most often in scans and support messages. Here's what's in the pipeline.
              </p>
              <ul className="mt-8 space-y-4">
                {coming.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base font-bold text-primary sm:text-lg">
                    <Tag className="mt-1 h-4 w-4 shrink-0 text-accent-foreground" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-[2rem] border border-border bg-card px-6 py-10 sm:px-10">
              <Mail className="h-10 w-10 text-accent-foreground" aria-hidden />
              <h2 className="mt-5 text-3xl font-extrabold text-primary sm:text-4xl">Suggest a topic</h2>
              <p className="mt-4 text-base leading-snug text-muted-foreground sm:text-lg">
                If there's an ingredient, brand, or aisle you'd like us to cover, send it our way. The best posts come from real scans and real questions.
              </p>
              <div className="mt-8">
                <Button asChild variant="outline" className="h-12 rounded-full px-7 text-sm font-bold">
                  <Link to="/contact" className="inline-flex items-center gap-2">
                    Get in touch <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="card">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <h2 className="text-3xl font-extrabold text-primary sm:text-4xl">Try it while you read</h2>
            <p className="mt-5 text-base leading-snug text-muted-foreground sm:text-lg">
              The best way to understand a label is to scan one. Create a free account and see how your usual products score.
            </p>
          </Reveal>
          <div className="mt-10">
            <Button asChild className="h-14 rounded-full px-9 text-base font-bold">
              <Link to="/auth">Create your free account</Link>
            </Button>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
