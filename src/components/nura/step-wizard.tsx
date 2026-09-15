import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhoneMockup, ScoreScreen } from "@/components/nura/phone-mockup";
import scannerPhoto from "@/assets/scanner-olive-oil.jpg.asset.json";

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

function CameraScreen({
  caption,
  photo = false,
}: {
  caption: string;
  photo?: boolean;
}) {
  return (
    <div className="relative flex h-full flex-col bg-primary/90">
      <div className="flex items-center justify-between p-4 text-[8px] font-bold uppercase tracking-[0.08em] text-card/70">
        <span>Scanner</span>
        <span>Sláinte</span>
      </div>
      <div className="relative mx-auto my-auto w-full max-w-[210px]">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-2 border-card/80">
          {photo ? (
            <img
              src={scannerPhoto.url}
              alt="Scanner viewfinder showing a bottle of olive oil"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="h-full w-full bg-[#0a1a12]" />
          )}
        </div>
      </div>
      <p className="pb-8 text-center text-xs font-semibold text-card/80">{caption}</p>
    </div>
  );
}

function WhatsInsideScreen() {
  return (
    <div className="flex h-full flex-col gap-2 bg-background p-3">
      <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        <span>What's inside</span>
        <span>Scanned</span>
      </div>
      <p className="text-xs font-bold text-primary">Everyday Porridge Oats</p>
      <ul className="space-y-1.5">
        {INSIDE_ROWS.map((row) => (
          <li
            key={row.name}
            className="flex items-start gap-2 rounded-lg bg-card px-2.5 py-2 shadow-soft"
          >
            <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${row.colour}`} />
            <span>
              <span className="block text-xs font-semibold leading-tight text-primary">{row.name}</span>
              <span className="block text-[10px] leading-tight text-muted-foreground">{row.note}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StepPhone({ children }: { children: ReactNode }) {
  return (
    <PhoneMockup className="max-w-[170px] border-card/20 shadow-2xl sm:max-w-[230px]">{children}</PhoneMockup>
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
        <CameraScreen caption="Starting the camera" />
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
        <CameraScreen photo caption="Position the barcode inside the frame" />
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
    <div className="rounded-[1.5rem] bg-primary p-4 shadow-2xl sm:rounded-[2rem] sm:p-8">
      {/* Progress indicators */}
      <div className="relative mb-9 flex items-center justify-between px-3 sm:mb-10 sm:px-8">
        <div className="absolute left-8 right-8 top-1/2 hidden h-0.5 -translate-y-1/2 bg-card/20 sm:block" aria-hidden />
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
              className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-extrabold transition-all sm:h-10 sm:w-10 sm:text-lg ${
                i === active
                  ? "border-4 border-primary bg-card text-primary"
                  : "bg-card/15 text-card/60 group-hover:bg-card/30 group-hover:text-card"
              }`}
            >
              {s.label}
            </span>
            <span
              className={`absolute -bottom-6 hidden whitespace-nowrap text-[11px] font-bold sm:-bottom-7 sm:block sm:text-xs ${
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
        className="animate-in fade-in slide-in-from-right-4 duration-300 sm:grid sm:min-h-[420px] sm:grid-cols-[minmax(0,400px)_auto] sm:items-center sm:justify-center sm:gap-6"
      >
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-card/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-card sm:px-4 sm:text-sm">
            Step {step.label}
          </span>
          <h3 className="mt-3 text-2xl font-extrabold leading-tight text-card sm:mt-4 sm:text-3xl">
            {step.title}
          </h3>
          <div className="mt-3 max-w-xl text-sm leading-relaxed text-card/80 sm:mt-4 sm:text-base">
            {step.body}
          </div>
        </div>
        <div className="mt-6 flex justify-center sm:mt-0 sm:w-[230px]">{step.image}</div>
      </div>

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between border-t border-card/15 pt-5 sm:mt-10 sm:pt-6">
        <button
          type="button"
          onClick={() => setActive((a) => Math.max(0, a - 1))}
          disabled={isFirst}
          className={`flex items-center gap-1.5 text-sm font-bold transition-colors sm:gap-2 sm:text-base ${
            isFirst ? "cursor-default text-card/30" : "text-card/60 hover:text-card"
          }`}
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
          Previous
        </button>
        {isLast ? (
          <Button
            asChild
            className="h-11 rounded-full bg-card px-6 text-sm font-extrabold text-primary shadow-lg transition-transform hover:scale-105 hover:bg-card sm:h-12 sm:px-8 sm:text-base"
          >
            <Link to="/auth">Create free account</Link>
          </Button>
        ) : (
          <button
            type="button"
            onClick={() => setActive((a) => Math.min(STEPS.length - 1, a + 1))}
            className="flex items-center gap-1.5 rounded-full bg-card px-6 py-2.5 text-sm font-extrabold text-primary shadow-lg transition-transform hover:scale-105 sm:gap-2 sm:px-8 sm:py-3.5 sm:text-base"
          >
            Next step
            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
