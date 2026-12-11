import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/nura/header";
import { Hero } from "@/components/nura/hero";
import { ShopMarquee } from "@/components/nura/shop-marquee";
import { ScoreDemo } from "@/components/nura/score-demo";
import { BreadCompare } from "@/components/nura/bread-compare";
import { ScannerGuide } from "@/components/nura/scanner-guide";
import { FlaggedIngredients } from "@/components/nura/flagged-ingredients";
import { ScoringFoundations } from "@/components/nura/scoring-foundations";
import { IrishMakers } from "@/components/nura/irish-makers";
import { FaqCta } from "@/components/nura/faq-cta";
import { Footer } from "@/components/nura/footer";
import { BetaGiveawayBubble } from "@/components/nura/beta-giveaway-bubble";
import { pageHead } from "@/lib/seo";

const title = "Sláinte: Scan barcodes for free";
const description =
  "Scan barcodes for free. Understand what's actually in the food, supplements and cosmetics you buy in Ireland. One simple 0–100 Sláinte Score.";

export const Route = createFileRoute("/")({
  head: () => pageHead({ title, description, path: "/" }),
  component: Index,
});

function Index() {
  return (
    <>
      <Header />
      <main>
        <h2 className="sr-only">Sláinte: scan food and supplements</h2>
        <Hero />
        <ShopMarquee />
        <ScoreDemo />
        <BreadCompare />
        <ScannerGuide />
        <FlaggedIngredients />
        <ScoringFoundations />
        <IrishMakers />
        <FaqCta />
      </main>
      <Footer />
      <BetaGiveawayBubble />
    </>
  );
}
