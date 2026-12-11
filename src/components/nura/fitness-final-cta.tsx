import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, ArrowRight, ChartNoAxesColumnIncreasing, Dumbbell, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "Get a Sláinte Score",
    copy: "0 to 100, powered by our methodology",
  },
  {
    icon: ArrowLeftRight,
    title: "Find better swaps",
    copy: "Higher-scoring alternatives with Sláinte+",
  },
  {
    icon: Dumbbell,
    title: "See the key info",
    copy: "Protein, carbs, fats and ingredients",
  },
];

export function FitnessFinalCta() {
  return (
    <section aria-labelledby="fitness-final-title" className="bg-background px-5 pb-16 pt-2 sm:px-8 sm:pb-24" data-testid="fitness-final-cta">
      <div className="mx-auto max-w-6xl">
        <p className="mx-auto max-w-3xl text-center text-base leading-loose text-muted-foreground sm:text-lg">
          Want the full picture? Explore the{" "}
          <Link to="/scan" className="rounded-lg bg-surface px-2 py-1 font-extrabold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">Sláinte Platform</Link>{" "}
          and our{" "}
          <Link to="/methodology" search={{ category: "supplements" }} className="rounded-lg bg-surface px-2 py-1 font-extrabold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">scoring methodology</Link>.
        </p>

        <div className="relative mt-9 overflow-hidden rounded-[2rem] bg-primary px-6 py-10 sm:rounded-[3rem] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute -left-40 -top-44 size-[30rem] rounded-full bg-accent/15" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 right-0 size-[34rem] rounded-full bg-primary-foreground/5" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
            <div className="text-center lg:text-left">
              <h2 id="fitness-final-title" className="text-4xl font-extrabold leading-[1.08] tracking-tight text-primary-foreground sm:text-5xl">
                Scan. Score. Make better choices.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-primary-foreground/90 lg:mx-0">
                See what’s really in your food, supplements and cosmetics, and find higher-scoring alternatives.
              </p>
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <Button asChild variant="secondary" size="lg" className="h-14 w-full rounded-full px-7 text-base font-bold shadow-soft sm:w-auto">
                  <Link to="/scan">
                    <ScanLine aria-hidden="true" className="size-5" />
                    Start scanning free
                    <ArrowRight aria-hidden="true" className="size-5" />
                  </Link>
                </Button>
                <Link to="/auth" className="rounded-md px-2 py-3 text-sm font-bold text-primary-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                  Already have an account? Sign in
                </Link>
              </div>
              <p className="mt-4 text-sm text-primary-foreground/75">No download needed. Scan a barcode or search by product name.</p>
            </div>

            <ul className="space-y-3 sm:space-y-4">
              {features.map(({ icon: Icon, title, copy }) => (
                <li key={title} className="flex items-center gap-4 rounded-2xl bg-card p-4 text-primary shadow-soft sm:p-5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface">
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
                  </span>
                  <div>
                    <h3 className="font-extrabold sm:text-lg">{title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{copy}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
