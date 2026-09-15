import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/nura/page-shell";
import { StepWizard } from "@/components/nura/step-wizard";
import { Section, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";
import { ScanLine, Barcode, Gauge, Sparkles, ArrowRight } from "lucide-react";
import * as React from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import offlineApple from "@/assets/premium/offline-apple.png";
import aiBroccoli from "@/assets/premium/ai-broccoli.png";
import insightsCarrot from "@/assets/premium/insights-carrot.png";
import lifetimeJar from "@/assets/premium/lifetime-jar.png";
import plusApple from "@/assets/steps/plus-apple-green.png";

const PREMIUM_FEATURES = [
  {
    image: offlineApple,
    title: "Offline Scanning",
    body: "Scan when you are not connected to the internet.",
  },
  {
    image: aiBroccoli,
    title: "AI Shopping Assistance",
    body: "Set up meal plans, workout plans and become your personal assitant.",
  },
  {
    image: insightsCarrot,
    title: "Deeper Insights",
    body: "Be productive with the data from the food or products you consume.",
  },
  {
    image: lifetimeJar,
    title: "Lifetime Launch Membership",
    body: "Once off, for life. Early supporters get extra goodies.",
  },
];

const title = "How to use Sláinte — scan any barcode in seconds";
const description =
  "Point your phone at a barcode. Sláinte gives you a simple 0–100 score, breaks down the ingredients, and suggests better choices.";
const crumbs = [
  { label: "Home", to: "/" },
  { label: "How to use", to: "/how-to-use" },
];

export const Route = createFileRoute("/how-to-use")({
  head: () => ({
    ...pageHead({ title, description, path: "/how-to-use" }),
    scripts: [breadcrumbJsonLd(crumbs)],
  }),
  component: HowToUsePage,
});

function HowToUsePage() {
  return (
    <PageShell>
      <Section>
        <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-card px-6 py-16 text-center shadow-soft sm:px-12 sm:py-24">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl" aria-hidden />
          <div className="absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-primary/10 blur-3xl" aria-hidden />
          <Reveal>
            <div className="relative mx-auto max-w-3xl">
              <span className="inline-block rounded-full bg-accent/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.2em] text-accent-foreground">
                It takes four seconds
              </span>
              <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-primary sm:text-6xl">
                How to use Sláinte
              </h1>
              <p className="mt-4 text-xl font-bold text-accent-foreground sm:text-2xl">
                No chemistry degree required.
              </p>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Point your camera at a barcode and you get a 0–100 score, a clear breakdown of what’s inside, and a better option when one exists.
              </p>
              <div className="mt-7 flex items-center justify-center gap-2.5" aria-hidden>
                <span className="h-3 w-3 rounded-full bg-risk-free" />
                <span className="h-3 w-3 rounded-full bg-risk-low" />
                <span className="h-3 w-3 rounded-full bg-risk-moderate" />
                <span className="h-3 w-3 rounded-full bg-risk-high" />
              </div>
              <div className="mt-10 flex flex-col items-center gap-4">
                <Button asChild className="h-14 rounded-full px-10 text-base font-bold shadow-lift transition-transform hover:scale-105">
                  <Link to="/auth">Sign up for free</Link>
                </Button>
                <p className="max-w-md text-sm leading-snug text-muted-foreground">
                  You can also join premium to unlock deeper insights, AI powered shopping assitance, offline scanning and more...
                </p>
              </div>
            </div>
          </Reveal>
        </div>
        <div className="mx-auto mt-14 max-w-4xl">
          <StepWizard />
        </div>
      </Section>

      <Section tone="surface">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-card px-6 py-14 sm:px-10 sm:py-20">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl text-center">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent-foreground/70">What the colours mean</p>
              <h2 className="mt-3 text-3xl font-extrabold text-primary sm:text-4xl">A score you can trust at a glance</h2>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <ScoreBadge band="Excellent" range="75 – 100" colour="bg-risk-free" text="Great nutritional profile, minimal additives, whole-food ingredients." />
              <ScoreBadge band="Good" range="50 – 74" colour="bg-risk-low" text="Solid choice, but a few ingredients or nutrients worth watching." />
              <ScoreBadge band="Poor" range="25 – 49" colour="bg-risk-moderate" text="Heavy processing, salt, sugar or additives. Eat sparingly." />
              <ScoreBadge band="Bad" range="0 – 24" colour="bg-risk-high" text="Ultra-processed, high in unwanted ingredients, or poor nutritional value." />
            </div>
          </div>
        </div>
      </Section>

      <Section tone="card">
        <div className="relative mx-auto max-w-4xl text-center">
          <Reveal>
            <img src={plusApple} alt="" aria-hidden loading="lazy" width={816} height={816} className="mx-auto h-24 w-24 object-contain" />
            <h2 className="mt-5 text-3xl font-extrabold text-primary sm:text-4xl">Go further with Sláinte+</h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-snug text-muted-foreground sm:text-lg">
              A free account keeps your full scan history, shows trends over time, and unlocks personalised better-choice suggestions.
              <br /><br />
              Premium features are built for people who want to take control of what they put in their body.
            </p>
          </Reveal>
          <PremiumCarousel />
          <div className="mt-12 flex flex-col items-center gap-4">
            <Button asChild className="h-14 rounded-full px-9 text-base font-bold">
              <Link to="/auth">Create your free account</Link>
            </Button>
            <Link to="/" className="text-sm font-bold text-muted-foreground underline transition-colors hover:text-primary">
              Back to home
            </Link>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}

function ScoreBadge({ band, range, colour, text }: { band: string; range: string; colour: string; text: string }) {
  return (
    <Reveal>
      <div className="flex h-full flex-col items-start rounded-2xl border border-border bg-background px-6 py-6 text-left">
        <div className="flex items-center gap-3">
          <span className={`h-4 w-4 rounded-full ${colour}`} aria-hidden />
          <p className="text-lg font-extrabold text-primary">{band}</p>
        </div>
        <p className="mt-1 text-sm font-bold text-muted-foreground">{range}</p>
        <p className="mt-3 text-sm leading-snug text-muted-foreground">{text}</p>
      </div>
    </Reveal>
  );
}

function PremiumCarousel() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selected, setSelected] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;
    setSelected(api.selectedScrollSnap());
    const onSelect = () => setSelected(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <div className="mt-10">
      <Carousel setApi={setApi} opts={{ align: "start", loop: true }} className="w-full">
        <CarouselContent className="-ml-4">
          {PREMIUM_FEATURES.map((feature) => (
            <CarouselItem key={feature.title} className="basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
              <Feature image={feature.image} title={feature.title} body={feature.body} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-3 sm:-left-5" />
        <CarouselNext className="-right-3 sm:-right-5" />
      </Carousel>
      <div className="mt-6 flex items-center justify-center gap-2">
        {PREMIUM_FEATURES.map((feature, index) => (
          <button
            key={feature.title}
            type="button"
            aria-label={`Show ${feature.title}`}
            onClick={() => api?.scrollTo(index)}
            className={`h-2 rounded-full transition-all ${
              index === selected ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Feature({ image, title, body }: { image: string; title: string; body: string }) {
  return (
    <div className="flex h-full flex-col items-center rounded-2xl border border-border bg-background px-5 py-7 text-center">
      <img src={image} alt="" aria-hidden loading="lazy" width={816} height={816} className="h-24 w-24 object-contain" />
      <h3 className="mt-4 text-lg font-extrabold text-primary">{title}</h3>
      <p className="mt-2 text-sm leading-snug text-muted-foreground">{body}</p>
    </div>
  );
}
