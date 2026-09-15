import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhoneMockup, ScoreScreen } from "@/components/nura/phone-mockup";

type Step = {
  label: string;
  short: string;
  title: string;
  body: ReactNode;
  image: ReactNode;
};

const SCORE_ROWS = [
  { range: "75–100 is excellent", colour: "bg-risk-free" },
  { range: "50–74 good", colour: "bg-risk-low" },
  { range: "25–49 poor", colour: "bg-risk-moderate" },
  { range: "0–24 bad", colour: "bg-risk-high" },
];

const INSIDE_ROWS = [
  { name: "Wholegrain oats", note: "A positive — high in fibre.", colour: "bg-risk-free" },
  { name: "Sea salt", note: "Keep an eye on this one.", colour: "bg-risk-moderate" },
  { name: "Vitamin E", note: "A positive antioxidant.", colour: "bg-risk-low" },
  { name: "E300 (ascorbic acid)", note: "Common and low concern.", colour: "bg-risk-free" },
];

/** A simple barcode drawn from alternating bars. */
function Barcode() {
  const bars = [3, 1, 2, 1, 4, 1, 2, 3, 1, 1, 2, 4, 1, 3, 1, 2, 1, 4, 2, 1, 3, 1];
  return (
    <div className="flex h-16 w-40 items-stretch justify-center gap-[2px] rounded-md bg-card p-2">
      {bars.map((w, i) => (
        <span key={i} className="h-full bg-primary" style={{ width: w }} />
      ))}
    </div>
  );
}

function CameraScreen({ withBarcode }: { withBarcode?: boolean }) {
  return (
    <div className="relative flex h-full flex-col bg-primary/90">
      <div className="flex items-center justify-between p-4 text-[10px] font-bold uppercase tracking-[0.2em] text-card/70">
        <span>Scanner</span>
        <span>Sláinte</span>
      </div>
      <div className="relative mx-auto my-auto w-full max-w-[190px]">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-2 border-card/80">
          {withBarcode ? (
            <div className="flex h-full items-center justify-center bg-primary/60">
              <Barcode />
            </div>
          ) : null}
          <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 rounded bg-accent" />
        </div>
      </div>
      <p className="pb-8 text-center text-xs font-semibold text-card/80">
        {withBarcode ? "Reading barcode…" : "Point at any barcode"}
      </p>
    </div>
  );
}

function WhatsInsideScreen() {
  return (
    <div className="flex h-full flex-col gap-3 bg-background p-4">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <span>What's inside</span>
        <span>Scanned</span>
      </div>
      <p className="text-sm font-bold text-primary">Everyday Porridge Oats</p>
      <ul className="space-y-2">
        {INSIDE_ROWS.map((row) => (
          <li
            key={row.name}
            className="flex items-start gap-2.5 rounded-xl bg-card px-3 py-2.5 shadow-soft"
          >
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${row.colour}`} />
            <span>
              <span className="block text-sm font-semibold text-primary">{row.name}</span>
              <span className="block text-xs text-muted-foreground">{row.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-auto text-center text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        Colours match the score
      </p>
    </div>
  );
}

function StepPhone({ children }: { children: ReactNode }) {
  return (
    <PhoneMockup className="max-w-[200px] border-card/20 shadow-2xl">{children}</PhoneMockup>
  );
}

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
    image: (
      <StepPhone>
        <CameraScreen />
      </StepPhone>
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
    image: (
      <StepPhone>
        <CameraScreen withBarcode />
      </StepPhone>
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
    image: (
      <StepPhone>
        <ScoreScreen
          score={82}
          verdict="Excellent"
          product="Everyday Porridge Oats"
          highlights={["High in fibre", "No additives", "Low in salt"]}
          why="Simple ingredients and a strong nutritional profile put this well ahead of most breakfast products."
        />
      </StepPhone>
    ),
  },
  {
    label: "04",
    short: "Alternatives",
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
    image: (
      <StepPhone>
        <WhatsInsideScreen />
      </StepPhone>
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
      <div
        key={active}
        className="animate-in fade-in slide-in-from-right-4 duration-300 sm:grid sm:grid-cols-[1fr_auto] sm:items-center sm:gap-10"
      >
        <div>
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
        <div className="mt-8 sm:mt-0">{step.image}</div>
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
