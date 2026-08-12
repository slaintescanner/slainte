import { Button } from "@/components/ui/button";
import { PhoneMockup, ScoreScreen } from "./phone-mockup";
import { Reveal } from "./section";
import { useWaitlist } from "./waitlist-context";

export function Hero() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="relative overflow-hidden bg-background px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-surface" />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <Reveal>
          <p className="text-xs font-extrabold uppercase tracking-[0.32em] text-accent-foreground/70">
            Nura
          </p>
          <h1 className="mt-5 text-[3.25rem] font-extrabold leading-[0.95] text-primary sm:text-7xl">
            Know what's inside.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Scan food and supplements. Get a simple 0 to 100 Nura Score. Understand why.
          </p>
          <div className="mt-8 flex flex-col items-start gap-3">
            <Button
              onClick={openWaitlist}
              size="lg"
              className="h-14 rounded-full px-8 text-base font-bold shadow-soft"
            >
              Join the waitlist
            </Button>
            <span className="text-sm font-semibold text-muted-foreground">Coming soon</span>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <PhoneMockup>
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
