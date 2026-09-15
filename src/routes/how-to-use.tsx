import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero, CardGrid } from "@/components/nura/page-shell";
import { Section, SectionHeading, Reveal } from "@/components/nura/section";
import { Button } from "@/components/ui/button";
import { pageHead, breadcrumbJsonLd } from "@/lib/seo";
import { ScanLine, Barcode, Gauge, ListChecks, Sparkles, ArrowRight, ShieldCheck, Zap } from "lucide-react";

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
      <PageHero
        h1="How to use Sláinte"
        lead="One scan. One score. No chemistry degree required."
        intro={
          <>
            <p>
              We turn print on the back of a packet into easy to understand language.

Point your camera at a barcode and you get a 0–100 score, a clear breakdown of what’s inside, and a better option when one exists.
            </p>
          </>
        }
      />

      <Section>
        <SectionHeading
          eyebrow="It takes four seconds"
          title="Sign up for free."
          copy="You can also join premium to unlock deeper insights, AI powered shopping assitance, offline scanning and more to be announced."
        />
        <div className="mt-14">
          <CardGrid
            columns={2}
            cards={[
              {
                label: "01",
                title: "Open the scanner",
                body: "Tap the scan button on the dashboard.\nThe camera wakes up instantly ",
              },
              {
                label: "02",
                title: "Point at the barcode",
                body: "Hold the barcode inside the frame.\nSláinte reads it automatically.",
              },
              {
                label: "03",
                title: "Read your score",
                body: (
                  <>
                    Get your Sláinte Score.
                    <span className="mt-4 flex flex-col items-start gap-2 text-left">
                      <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-risk-free" />75–100 is excellent</span>
                      <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-risk-low" />50–74 good</span>
                      <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-risk-moderate" />25–49 poor</span>
                      <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-risk-high" />0–24 bad</span>
                    </span>
                  </>
                ),
              },
              {
                label: "04",
                title: "Check what’s inside",
                body: "Swipe through the positives, what to watch out for, the additives, and the nutrition/ ingredients.\n\nNo formulation degree required to understand what you're putting on your skin. \n\nNo food science degree required to understand what you're putting in your body.",
              },
            ]}
          />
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
            <Sparkles className="mx-auto h-10 w-10 text-accent-foreground" aria-hidden />
            <h2 className="mt-5 text-3xl font-extrabold text-primary sm:text-4xl">Go further with Sláinte</h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-snug text-muted-foreground sm:text-lg">
              A free account keeps your full scan history, shows trends over time, and unlocks personalised better-choice suggestions. Premium features are built for people who want to take control of what they put in their body.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            <Feature icon={<ListChecks className="h-6 w-6" />} title="History" body="Every scan saved, searchable, and deletable." />
            <Feature icon={<Zap className="h-6 w-6" />} title="Insights" body="See which brands and categories score best for you." />
            <Feature icon={<ShieldCheck className="h-6 w-6" />} title="Better choices" body="Swap to higher-scoring alternatives in the same aisle." />
          </div>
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

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-border bg-background px-5 py-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent-foreground">{icon}</div>
      <h3 className="mt-4 text-lg font-extrabold text-primary">{title}</h3>
      <p className="mt-2 text-sm leading-snug text-muted-foreground">{body}</p>
    </div>
  );
}
