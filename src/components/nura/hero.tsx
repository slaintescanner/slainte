import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PhoneMockup, ScoreScreen } from "./phone-mockup";
import { Reveal } from "./section";
import { useWaitlist } from "./waitlist-context";

export function Hero() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="relative overflow-hidden bg-background px-5 pb-20 pt-14 text-center sm:px-8 sm:pb-28 sm:pt-20">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-surface" />
      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
        <Reveal className="w-full">
          <p className="text-xs font-extrabold uppercase tracking-[0.32em] text-accent-foreground/70 sm:text-sm">
            Nura
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl text-[3.25rem] font-extrabold leading-[0.95] text-primary sm:text-7xl">
            Know what's inside.
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl">
            Scan food and supplements. Get a simple 0 to 100 Nura Score. Understand why.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-14 rounded-full px-8 text-base font-bold shadow-soft"
            >
              <Link to="/auth">Create your free account</Link>
            </Button>
            <button
              type="button"
              onClick={openWaitlist}
              className="text-sm font-semibold text-muted-foreground underline underline-offset-8 sm:text-base"
            >
              Or join the waitlist for updates
            </button>
          </div>
        </Reveal>

        <Reveal delay={120} className="mt-14 w-full sm:mt-16">
          <PhoneMockup className="max-w-[340px]">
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
