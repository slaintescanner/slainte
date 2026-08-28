import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSession } from "@/hooks/use-session";
import { WaitlistProvider } from "@/components/nura/waitlist-context";
import { WaitlistDialog } from "@/components/nura/waitlist-dialog";
import { Header } from "@/components/nura/header";
import { Hero } from "@/components/nura/hero";
import { Steps } from "@/components/nura/steps";
import { ScoreDemo } from "@/components/nura/score-demo";
import { ScoreScale } from "@/components/nura/score-scale";
import { Categories } from "@/components/nura/categories";
import { AiSection } from "@/components/nura/ai-section";
import { Comparison } from "@/components/nura/comparison";
import { Trust } from "@/components/nura/trust";
import { FinalCta } from "@/components/nura/final-cta";
import { Footer } from "@/components/nura/footer";

const title = "Nura: Know what's inside";
const description =
  "Scan food and supplements. Get a simple 0 to 100 Nura Score and understand why. Join the waitlist for early access.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const { user, loading } = useSession();

  useEffect(() => {
    if (!loading && user) {
      void navigate({ to: "/scan", replace: true });
    }
  }, [loading, user, navigate]);

  if (!loading && user) return null;

  return (
    <WaitlistProvider>
      <Header />
      <main>
        <h1 className="sr-only">Nura: know what's inside your food and supplements</h1>
        <Hero />
        <Steps />
        <ScoreDemo />
        <ScoreScale />
        <Categories />
        <AiSection />
        <Comparison />
        <Trust />
        <FinalCta />
      </main>
      <Footer />
      <WaitlistDialog />
    </WaitlistProvider>
  );
}
