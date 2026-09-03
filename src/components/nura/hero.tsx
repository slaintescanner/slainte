import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PhoneMockup, ScoreScreen } from "./phone-mockup";
import { Reveal } from "./section";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-surface" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-14 lg:flex-row lg:items-center lg:gap-10">
        <Reveal className="w-full text-center lg:text-left">
          <p className="text-xs font-extrabold uppercase tracking-[0.32em] text-accent-foreground/70 sm:text-sm">
            Sláinte
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-[3.25rem] font-extrabold leading-[0.95] text-primary sm:text-7xl lg:mx-0">
            Make better choices for your health.
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl lg:mx-0">
            Scan food and supplements to get a simple 0 to 100 Sláinte Score. Understand what's actually in the products you consume.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 lg:items-start">
            <Button
              asChild
              size="lg"
              className="h-14 rounded-full px-8 text-base font-bold shadow-soft"
            >
              <Link to="/dashboard">Scan your first product</Link>
            </Button>
          </div>
        </Reveal>

        <Reveal delay={120} className="w-full shrink-0 text-center lg:max-w-[280px]">
          <PhoneMockup className="mx-auto max-w-[280px] lg:max-w-[260px]">
            <ScoreScreen
              score={92}
              verdict="Excellent"
              product="Protein Bar"
              highlights={["High protein", "Low sugar", "Simple ingredients"]}
              why="A strong nutritional profile with a short, simple ingredient list."
            />
          </PhoneMockup>
        </Reveal>
      </div>
    </section>
  );
}
