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

// Standard EAN-13 encoding tables
const EAN_L = ["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
const EAN_G = ["0100111","0110011","0011011","0100001","0011101","0111001","0000101","0010001","0001001","0010111"];
const EAN_R = ["1110010","1100110","1101100","1000010","1011100","1001110","1010000","1000100","1001000","1110100"];
const EAN_PARITY = ["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];

/** A genuine, scannable EAN-13 barcode drawn as SVG from the official spec. */
function Ean13({ code, className }: { code: string; className?: string }) {
  const digits = code.split("").map(Number);
  const first = digits[0]!;
  const parity = EAN_PARITY[first]!;
  let bits = "101";
  for (let i = 1; i <= 6; i++) bits += parity[i - 1] === "L" ? EAN_L[digits[i]!] : EAN_G[digits[i]!];
  bits += "01010";
  for (let i = 7; i <= 12; i++) bits += EAN_R[digits[i]!];
  bits += "101";

  const quiet = 6;
  const module = 2;
  const barTop = 4;
  const barH = 46;
  const guardH = 52;
  const total = bits.length + quiet * 2;
  const w = total * module;
  const h = guardH + barTop + 14;
  const isGuard = (i: number) => i < 3 || (i >= 45 && i < 50) || i >= 92;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label={`Barcode ${code}`}>
      <rect width={w} height={h} fill="white" />
      {bits.split("").map((b, i) =>
        b === "1" ? (
          <rect
            key={i}
            x={(quiet + i) * module}
            y={barTop}
            width={module}
            height={isGuard(i) ? guardH : barH}
            fill="black"
          />
        ) : null,
      )}
      <text x={quiet} y={h - 2} fontSize="11" fontFamily="monospace" fill="black">{first}</text>
      <text x={(quiet + 3 + 21) * module} y={h - 2} fontSize="11" fontFamily="monospace" textAnchor="middle" fill="black">
        {code.slice(1, 7)}
      </text>
      <text x={(quiet + 50 + 21) * module} y={h - 2} fontSize="11" fontFamily="monospace" textAnchor="middle" fill="black">
        {code.slice(7)}
      </text>
    </svg>
  );
}

function CameraScreen({ caption = "Point at any barcode" }: { caption?: string }) {
  return (
    <div className="relative flex h-full flex-col bg-primary/90">
      <div className="flex items-center justify-between p-4 text-[8px] font-bold uppercase tracking-[0.08em] text-card/70">
        <span>Scanner</span>
        <span>Sláinte</span>
      </div>
      <div className="relative mx-auto my-auto w-full max-w-[190px]">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border-2 border-card/80">
          <div className="flex h-full items-center justify-center bg-primary/60 p-4">
            <div className="rounded-lg bg-card p-2">
              <Ean13 code="5099801006316" className="h-14 w-auto" />
            </div>
          </div>
          <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 rounded bg-accent" />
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
        <CameraScreen caption="Reading barcode…" />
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
      <div className="relative mb-12 flex items-center justify-between px-2">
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
        className="animate-in fade-in slide-in-from-right-4 duration-300 sm:grid sm:min-h-[380px] sm:grid-cols-[1fr_auto] sm:items-center sm:gap-10"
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
