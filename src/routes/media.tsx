import proteinPerDay from "@/assets/journal/protein-per-day-share.jpg.asset.json";
import naturalSweeteners from "@/assets/journal/natural-sweeteners-share.jpg.asset.json";
import proteinCalculator from "@/assets/journal/protein-calculator/protein-calculator-hero-16x9.jpg.asset.json";
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/nura/page-shell";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";
import { ArrowRight } from "lucide-react";
import journalLabels from "@/assets/journal-labels.jpg";
import journalIngredients from "@/assets/journal-ingredients.jpg";
import journalIrish from "@/assets/journal-irish.jpg";
import journalMethod from "@/assets/journal-method.jpg";
import journalScanners from "@/assets/journal/food-scanner-apps-ireland.jpg";
import journalNutrition from "@/assets/journal/irish-basket.jpg";
import journalUltraProcessed from "@/assets/journal/ultra-processed-foods-ireland.jpg";
import journalENumbers from "@/assets/journal/e-numbers-label-guide.jpg";
import journalIngredientsList from "@/assets/journal/ingredients-list-hero.jpg";
import journalProteinBars from "@/assets/journal/protein-bars-hero.jpg";
import journalSweeteners from "@/assets/journal/sweeteners-hero.jpg";
import journalEmulsifiers from "@/assets/journal/emulsifiers-hero.jpg";
import journalPreservatives from "@/assets/journal/preservatives-hero.jpg";
import journalCommonAdditives from "@/assets/journal/common-additives-hero.jpg";
import journalAspartame from "@/assets/journal/aspartame-hero.jpg";
import journalAcesulfame from "@/assets/journal/acesulfame-hero.jpg";
import journalMsg from "@/assets/journal/msg-hero.jpg";
import journalNitrite from "@/assets/journal/sodium-nitrite-hero.jpg";
import journalMaltodextrin from "@/assets/journal/maltodextrin-hero.jpg.asset.json";
import journalSeedOils from "@/assets/journal/seed-oils-hero.jpg";
import journalProteinYoghurt from "@/assets/journal/protein-yoghurt-share.jpg.asset.json";
import journalBreakfastCereal from "@/assets/journal/breakfast-cereal-share.jpg.asset.json";
import journalSucralose from "@/assets/journal/sucralose-hero.jpg";
import journalHighProtein from "@/assets/journal/high-protein-hero.jpg";
import sugarGuide from "@/assets/journal/sugar-guide-share.jpg.asset.json";
import granolaMuesli from "@/assets/journal/granola-muesli-share.jpg.asset.json";
import { BATCH, DAILY, batchImage } from "@/lib/journal-batch";

const title = "Irish Food & Nutrition Guides | Sláinte Journal";
const description =
  "The latest Sláinte guides to food scanners, ingredients, labels, nutrition questions and transparent product scoring.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "Media", to: "/media" },
];

const batchPosts = BATCH.filter((a) => !a.landing).map((a) => ({
  label: a.category ?? "Journal",
  title: a.h1,
  body: a.description,
  to: a.slug,
  image: batchImage(a),
  alt: `Illustration for ${a.h1}`,
}));

// Daily blog run first (newest at the top), then the reference guides batch.
const dailyPosts = [
  {"label": "Nutrition", "title": "How Much Protein Do I Need? Free Protein Calculator", "body": "Put in your weight and goal and get a practical daily protein range in seconds, then see what 120g of protein looks like in real Irish supermarket food.", "to": "/learn/how-much-protein-do-i-need", "image": proteinCalculator.url, "alt": "High-protein foods including eggs, yogurt, chicken, salmon, oats and lentils"},
  ...[...DAILY].reverse().map((a) => ({
    label: a.category ?? "Journal",
    title: a.h1,
    body: a.card ?? a.description,
    to: a.slug,
    image: batchImage(a),
    alt: `Illustration for ${a.h1}`,
  })),
  {"label": "Nutrition", "title": "How Much Protein Do You Actually Need Per Day?", "body": "From protein yoghurts to shakes and bars, protein is everywhere. But how much do you actually need? We look at the science and real Irish supermarket foods.", "to": "/learn/how-much-protein-per-day", "image": proteinPerDay.url, "alt": "Porridge oats, yoghurt, eggs, chickpeas, milk and chicken on a stone kitchen counter"},
  {"label": "Nutrition", "title": "Honey vs Sugar vs Maple Syrup: Are Natural Sweeteners Actually Healthier?", "body": "Honey, maple syrup and date syrup are often promoted as healthier alternatives to sugar. We compared real Irish supermarket products to see whether the labels support that reputation.", "to": "/learn/honey-vs-sugar-vs-maple-syrup", "image": naturalSweeteners.url, "alt": "Four bowls of white sugar, honey, maple syrup and date syrup"},
  { label: "Nutrition", title: "How Much Sugar Is Too Much? Reading Irish Food Labels", body: "A can of Coca-Cola contains 35g of sugar, but the label says that’s 39% of your daily reference intake. We explain why that percentage doesn’t tell the whole story.", to: "/learn/how-much-sugar-is-too-much", image: sugarGuide.url, alt: "Cola, orange juice and natural yoghurt beside an of which sugars label" },
  {
    label: "Nutrition",
    title: "Granola vs Muesli: Which Is Actually Healthier?",
    body: "Granola and muesli can look almost identical, but their nutrition labels tell different stories. We compared three Irish products to see what matters.",
    to: "/learn/granola-vs-muesli",
    image: granolaMuesli.url,
    alt: "Muesli and crunchy granola in two ceramic breakfast bowls",
  },
  {
    label: "Nutrition",
    title: "Breakfast Cereal: What Actually Makes One Better Than Another?",
    body: "How to compare fibre, sugars, salt, wholegrains, fortification and serving size without letting the front of the box decide.",
    to: "/learn/how-to-choose-breakfast-cereal",
    image: journalBreakfastCereal.url,
    alt: "Oats, corn flakes and granola beside a card reading Read the whole label",
  },
  {
    label: "Nutrition",
    title: "Protein Yoghurt: Is It Actually Better Than Normal Yoghurt?",
    body: "What high protein legally means, where the extra protein comes from and how to compare sugars, ingredients and pot sizes without letting one number decide.",
    to: "/learn/protein-yoghurt",
    image: journalProteinYoghurt.url,
    alt: "Natural and high-protein yoghurt pots beside a card explaining that more protein does not automatically mean better",
  },
  {
    label: "Nutrition",
    title: "Seed Oils: Are We Blaming the Wrong Thing?",
    body: "What omega-6 fats actually do, what human trials show about inflammation, what happens when oils are heated and why the food around the oil matters more than its name.",
    to: "/learn/are-seed-oils-bad-for-you",
    image: journalSeedOils,
    alt: "Illustration of a bottle of cooking oil between a pan of home-cooked vegetables and a tray of deep-fried snacks",
  },
  {
    label: "Ingredients",
    title: "Maltodextrin: What Is It Doing in Your Food?",
    body: "What maltodextrin is, why foods use it, how it affects blood glucose and why low sugars does not necessarily mean low carbohydrate.",
    to: "/learn/maltodextrin",
    image: journalMaltodextrin.url,
    alt: "Illustration of a chocolate bar and maltodextrin powder beside an ingredients label and separate carbohydrate and sugars cards",
  },
  {
    label: "Ingredients",
    title: "Why Is Sodium Nitrite (E250) Added to Bacon and Ham?",
    body: "What E250 does in cured meat, why it matters for stopping botulism, what EFSA says about nitrosamines and how the EU tightened nitrite limits in 2025.",
    to: "/learn/sodium-nitrite-e250",
    image: journalNitrite,
    alt: "Illustration of cured ham and bacon beside an ingredients card highlighting Preservative: Sodium Nitrite (E250)",
  },
  {
    label: "Ingredients",
    title: "Is MSG Actually Bad for You? What E621 Really Means",
    body: "What monosodium glutamate is, what EFSA's 30 mg/kg group ADI means, what the headache studies actually found and why No MSG isn't a nutrition score.",
    to: "/learn/msg-e621",
    image: journalMsg,
    alt: "Illustration of a noodle soup packet beside an ingredients panel highlighting flavour enhancer E621, with tomatoes, soy sauce and cheese",
  },
  {
    label: "Ingredients",
    title: "Is Sugar-Free Really Better for You? What Acesulfame K (E950) Actually Means",
    body: "What replaces the sugar in zero-sugar drinks, what EFSA's 2025 review of E950 found, why the ADI rose to 15 mg/kg and why safe isn't the same as nutritious.",
    to: "/learn/acesulfame-k-e950",
    image: journalAcesulfame,
    alt: "Illustration of a regular and a zero-sugar drink with an ingredients label highlighting Sweetener: Acesulfame K (E950)",
  },
  {
    label: "Ingredients",
    title: "Sucralose (E955): Is It Safe? What the Evidence Says",
    body: "What E955 is, what EFSA's February 2026 review found, what the 15 mg/kg ADI means and why heating sucralose is still an open question.",
    to: "/learn/sucralose-e955",
    image: journalSucralose,
    alt: "Illustration of a zero-sugar drink, yoghurt and sweetener beside an ingredients label with sucralose E955 highlighted",
  },
  {
    label: "Ingredients",
    title: "Aspartame (E951): What It Is and What the Evidence Says",
    body: "What E951 is, why it's used, what the ADI means, why labels mention phenylalanine and how to read the 2023 IARC and JECFA findings.",
    to: "/learn/aspartame-e951",
    image: journalAspartame,
    alt: "Illustration of a zero-sugar drink can beside an ingredients label with aspartame E951 highlighted",
  },
  {
    label: "Ingredients",
    title: "10 Common Food Additives on Irish Food Labels, Explained",
    body: "What E300, E322, E415, E621, E950 and five more common additives actually are, what they do and how to read them on a label.",
    to: "/learn/common-food-additives-ireland",
    image: journalCommonAdditives,
    alt: "Illustration of an ingredients label surrounded by an orange, a lemon, jam, chocolate, noodles and a soft drink can",
  },
  {
    label: "Ingredients",
    title: "Preservatives in Food: What They Do and Why They're Used",
    body: "What E250 sodium nitrite, E202 potassium sorbate and E211 sodium benzoate actually do, and why one preservative never tells you the whole story.",
    to: "/learn/preservatives",
    image: journalPreservatives,
    alt: "Illustration of jam, sliced ham, juice and bread behind a large blank ingredients label",
  },
  {
    label: "Nutrition",
    title: "High Protein Doesn't Always Mean Healthy",
    body: "What high protein and source of protein legally mean, and the sugar, fibre, salt, ingredient and serving checks that come next.",
    to: "/learn/high-protein",
    image: journalHighProtein,
    alt: "Illustrated supermarket shelf of high-protein products with a magnifying glass over a nutrition table",
  },
  {
    label: "Ingredients",
    title: "Emulsifiers in Food: What Are They and Should You Care?",
    body: "What E322 lecithins and E471 actually do, how emulsifiers are authorised in Ireland and what the gut health research really shows.",
    to: "/learn/emulsifiers",
    image: journalEmulsifiers,
    alt: "Illustration of oil and water separated in one glass and smoothly mixed in another",
  },
  {
    label: "Labels",
    title: "How to Read an Ingredients List in Ireland",
    body: "Ingredient order, QUID percentages, bold allergens, may contain warnings, brackets, E numbers and what no added sugar really means.",
    to: "/learn/ingredients-list-ireland",
    image: journalIngredientsList,
    alt: "Illustrated food packet with its ingredients list enlarged and labelled",
  },
  {
    label: "Nutrition",
    title: "Are Protein Bars Actually Healthy? What the Label Tells You",
    body: "What high protein, low sugar and high fibre claims mean, why polyols turn up in protein bars and how to compare two bars fairly.",
    to: "/learn/protein-bars",
    image: journalProteinBars,
    alt: "Illustrated shelf of generic protein bars with one flipped to show its nutrition table",
  },
  {
    label: "Ingredients",
    title: "Artificial Sweeteners Explained: Aspartame, Sucralose & Acesulfame K",
    body: "What E950, E951 and E955 are, what an ADI means, how Irish labels show sweeteners and why zero sugar is not a verdict on its own.",
    to: "/learn/artificial-sweeteners",
    image: journalSweeteners,
    alt: "Illustrated zero-sugar drink, protein bar and yoghurt with E950, E951 and E955 tags",
  },
  {
    label: "Ingredients",
    title: "What Are E Numbers? A Simple Guide for Irish Shoppers",
    body: "What the E means, why additives are used, how Irish labels identify them and why one unfamiliar number is never the whole verdict.",
    to: "/learn/e-numbers-ireland",
    image: journalENumbers,
    alt: "Illustrated ingredient label highlighting E100, E300, E322 and E950 beside familiar foods",
  },
  {
    label: "Processing",
    title: "Ultra-Processed Foods in Ireland: How to Spot Them on a Food Label",
    body: "The four NOVA groups, the formulation signals worth noticing, and why an E number or long ingredient list is not a verdict on its own.",
    to: "/learn/ultra-processed-foods-ireland",
    image: journalUltraProcessed,
    alt: "Illustration of a supermarket shelf and an enlarged ingredient label with formulation callouts",
  },
  {
    label: "Food scanners",
    title: "Best Food Scanner Apps in Ireland: A 2026 Guide",
    body: "Yuka, Open Food Facts, Fooducate and Sláinte compared by coverage, transparency and usefulness for an Irish supermarket shop.",
    to: "/learn/food-scanner-apps-ireland",
    image: journalScanners,
    alt: "Illustration of a phone scanning barcodes on a group of everyday groceries",
  },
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
    label: "Irish shopping",
    title: "Irish Supermarkets Worth Knowing",
    body: "Dunnes Stores, SuperValu, Tesco, Lidl, Aldi and Centra explained, including ownership, own labels, origin marks and fair price comparisons.",
    to: "/learn/irish-supermarkets",
    image: journalIrish,
    alt: "Illustration of a supermarket shelf of grocery staples",
  },
  {
    label: "Nutrition",
    title: "Nutrition Questions, Answered",
    body: "Clear Irish answers on sugar, salt, protein claims, processing, vitamin D, folic acid and how to compare two packs fairly.",
    to: "/learn/faqs",
    image: journalNutrition,
    alt: "Illustration of a basket filled with Irish grocery staples",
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

const posts = [...dailyPosts, ...batchPosts];




export const Route = createFileRoute("/media")({
  head: () => ({
    ...pageHead({ title, description, path: "/media" }),
    scripts: [
      breadcrumbJsonLd(crumbs),
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "The Sláinte Journal",
          description,
          url: "https://tryslainte.com/media",
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: posts.length,
            itemListElement: posts.map((post, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: post.title,
              url: `https://tryslainte.com${post.to}`,
            })),
          },
        }),
      },
    ],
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
        h1="Irish Food, Ingredients & Nutrition Guides"
        lead="The Sláinte Journal: plain-language guides to the stuff on your shelves."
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
          <div className="-mx-5 -mb-px flex items-center gap-x-6 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-x-7 sm:gap-y-1 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            {filters.map((filter) => {
              const isActive = filter === active;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActive(filter)}
                  aria-pressed={isActive}
                  className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-3 text-xs font-extrabold uppercase tracking-[0.2em] transition-colors ${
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
    </PageShell>
  );
}
