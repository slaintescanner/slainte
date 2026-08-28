import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PhoneMockup, ScoreScreen } from "./phone-mockup";
import { Reveal } from "./section";
import { useWaitlist } from "./waitlist-context";

export function Hero() {
  const { openWaitlist } = useWaitlist();

  return (
    <section className="relative overflow-hidden bg-background px-5 pb-24 pt-16 text-center sm:px-8 sm:pb-32 sm:pt-24">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-surface" />
      <div className="pointer-events-none absolute -left-32 top-1/2 h-96 w-96 rounded-full bg-surface" />
      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
        <Reveal className="w-full">
          <p className="text-base font-extrabold uppercase tracking-[0.4em] text-accent-foreground/70 sm:text-xl">
            Nura
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl text-[4.25rem] font-extrabold leading-[0.92] text-primary sm:text-[8rem]">
            Know what's inside.
          </h1>
          <p className="mx-auto mt-8 max-w-3xl text-2xl leading-snug text-muted-foreground sm:text-4xl">
            Scan food and supplements. Get a simple 0 to 100 Nura Score. Understand why.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4">
            <Button
              asChild
              size="lg"
              className="h-16 rounded-full px-10 text-xl font-bold shadow-soft sm:h-20 sm:px-14 sm:text-2xl"
            >
              <Link to="/auth">Create your free account</Link>
            </Button>
            <button
              type="button"
              onClick={openWaitlist}
              className="text-lg font-semibold text-muted-foreground underline underline-offset-8 sm:text-xl"
            >
              Or join the waitlist for updates
            </button>
          </div>
        </Reveal>

        <Reveal delay={120} className="mt-16 w-full sm:mt-20">
          <PhoneMockup className="max-w-[380px]">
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
