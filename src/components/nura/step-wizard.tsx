import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Step = {
  label: string;
  short: string;
  title: string;
  body: ReactNode;
};

const SCORE_ROWS = [
  { range: "75–100 is excellent", colour: "bg-risk-free" },
  { range: "50–74 good", colour: "bg-risk-low" },
  { range: "25–49 poor", colour: "bg-risk-moderate" },
  { range: "0–24 bad", colour: "bg-risk-high" },
];

const STEPS: Step[] = [
  {
    label: "01",
    short: "Open",
    title: "Open the scanner",
    body: (
      <>
        Tap the scan button on the dashboard.
        <br />
        The camera wakes up instantly.
      </>
    ),
  },
  {
    label: "02",
    short: "Point",
    title: "Point at the barcode",
    body: (
      <>
        Hold the barcode inside the frame.
        <br />
        Sláinte reads it automatically.
      </>
    ),
  },
  {
    label: "03",
    short: "Score",
    title: "Read your score",
    body: (
      <>
        <span className="block">Get your Sláinte Score.</span>
        <span className="mt-4 flex flex-col items-start gap-2">
          {SCORE_ROWS.map((row) => (
            <span key={row.range} className="flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${row.colour}`} />
              {row.range}
            </span>
          ))}
        </span>
      </>
    ),
  },
  {
    label: "04",
     short: "Alternatives\n",
    title: "Check what’s inside",
    body: (
      <>
        Swipe through to see:
        <br />
        The positives
        <br />
        What to watch out for.
        <br />
        The additives,
        <br />
        Nutrition / ingredients.
        <br />
        <br />
        No formulation degree required to understand what you're putting on your skin, and no food science degree required to understand what you're eating.
      </>
    ),
  },
];

export function StepWizard() {
  const [active, setActive] = useState(0);
  const step = STEPS[active]!;
  const isFirst = active === 0;
  const isLast = active === STEPS.length - 1;

  return (
    <div className="rounded-[2rem] bg-primary p-6 shadow-2xl sm:p-10">
      {/* Progress indicators */}
      <div className="relative mb-14 flex items-center justify-between px-2">
        <div className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-card/20" aria-hidden />
        {STEPS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setActive(i)}
            aria-current={i === active ? "step" : undefined}
            aria-label={`Step ${s.label}: ${s.title}`}
            className="group relative z-10 flex flex-col items-center"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full text-lg font-extrabold transition-all ${
                i === active
                  ? "border-4 border-primary bg-card text-primary"
                  : "bg-card/15 text-card/60 group-hover:bg-card/30 group-hover:text-card"
              }`}
            >
              {s.label}
            </span>
            <span
              className={`absolute -bottom-7 whitespace-nowrap text-xs font-bold ${
                i === active ? "text-card" : "text-card/40 group-hover:text-card/70"
              }`}
            >
              {s.short}
            </span>
          </button>
        ))}
      </div>

      {/* Active step content */}
      <div key={active} className="min-h-[220px] animate-in fade-in slide-in-from-right-4 duration-300">
        <span className="inline-block rounded-full bg-card/10 px-4 py-1 text-sm font-bold uppercase tracking-wider text-card">
          Step {step.label}
        </span>
        <h3 className="mt-4 text-3xl font-extrabold leading-tight text-card sm:text-4xl">
          {step.title}
        </h3>
        <div className="mt-4 max-w-xl text-base leading-relaxed text-card/80 sm:text-lg">
          {step.body}
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-10 flex items-center justify-between border-t border-card/15 pt-6">
        <button
          type="button"
          onClick={() => setActive((a) => Math.max(0, a - 1))}
          disabled={isFirst}
          className={`flex items-center gap-2 font-bold transition-colors ${
            isFirst ? "cursor-default text-card/30" : "text-card/60 hover:text-card"
          }`}
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
          Previous
        </button>
        {isLast ? (
          <Button
            asChild
            className="h-12 rounded-full bg-card px-8 font-extrabold text-primary shadow-lg transition-transform hover:scale-105 hover:bg-card"
          >
            <Link to="/auth">Create free account</Link>
          </Button>
        ) : (
          <button
            type="button"
            onClick={() => setActive((a) => Math.min(STEPS.length - 1, a + 1))}
            className="flex items-center gap-2 rounded-full bg-card px-8 py-3.5 font-extrabold text-primary shadow-lg transition-transform hover:scale-105"
          >
            Next step
            <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
