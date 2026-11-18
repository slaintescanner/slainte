import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import {
  GOALS,
  GOAL_ORDER,
  MEAL_OPTIONS,
  calculateProtein,
  parseWeight,
  type ProteinGoal,
  type WeightUnit,
} from "@/lib/protein-calculator";

/**
 * The protein calculator card. Everything is calculated in the browser and
 * nothing the person types is stored or sent anywhere; analytics only ever
 * receive the goal and meal count, never the weight.
 */
export function ProteinCalculator() {
  const ids = useId();
  const [weight, setWeight] = useState("");
  const [unit, setUnit] = useState<WeightUnit>("kg");
  const [goal, setGoal] = useState<ProteinGoal | null>(null);
  const [meals, setMeals] = useState<number>(4);
  const [touched, setTouched] = useState(false);
  const started = useRef(false);
  const completedKey = useRef("");
  const cardRef = useRef<HTMLDivElement>(null);

  const check = useMemo(() => parseWeight(weight, unit), [weight, unit]);
  const result = check.ok && goal ? calculateProtein(check.kg, goal, meals) : null;

  useEffect(() => {
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          track("protein_calculator_viewed");
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!result || !goal) return;
    const key = `${goal}-${meals}`;
    if (completedKey.current === key) return;
    const timer = window.setTimeout(() => {
      completedKey.current = key;
      track("protein_calculator_completed", { goal, meals, unit });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [result, goal, meals, unit]);

  const start = () => {
    if (started.current) return;
    started.current = true;
    track("protein_calculator_started");
  };

  const showError = touched && !check.ok && check.reason !== "empty";
  const errorId = `${ids}-weight-help`;

  return (
    <div
      ref={cardRef}
      id="protein-calculator"
      className="scroll-mt-24 rounded-[2rem] border-2 border-accent/60 bg-card p-5 shadow-[var(--shadow-lift)] sm:p-8"
    >
      <h2 className="text-2xl font-extrabold leading-tight text-primary sm:text-3xl">
        How much protein do you need?
      </h2>
      <p className="mt-2 text-base leading-snug text-muted-foreground">
        Enter your weight and goal. We'll give you a practical daily range.
      </p>

      <div className="mt-6">
        <label htmlFor={`${ids}-weight`} className="text-sm font-extrabold text-primary">
          Your weight
        </label>
        <div className="mt-2 flex items-stretch gap-3">
          <input
            id={`${ids}-weight`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder={unit === "kg" ? "e.g. 72" : "e.g. 160"}
            value={weight}
            aria-invalid={showError}
            aria-describedby={errorId}
            onFocus={start}
            onBlur={() => setTouched(true)}
            onChange={(event) => {
              start();
              setWeight(event.target.value.replace(/[^\d.,]/g, ""));
            }}
            className="h-14 min-w-0 flex-1 rounded-2xl border border-input bg-background px-4 text-xl font-extrabold tabular-nums text-primary outline-none transition-colors placeholder:font-semibold placeholder:text-muted-foreground/70 focus-visible:border-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          <fieldset className="flex shrink-0 rounded-2xl border border-input bg-muted p-1">
            <legend className="sr-only">Weight unit</legend>
            {(["kg", "lb"] as const).map((option) => (
              <label key={option} className="relative">
                <input
                  type="radio"
                  name={`${ids}-unit`}
                  value={option}
                  checked={unit === option}
                  onChange={() => {
                    start();
                    setUnit(option);
                  }}
                  className="peer sr-only"
                />
                <span className="flex h-full min-w-12 cursor-pointer items-center justify-center rounded-xl px-3 text-sm font-extrabold text-muted-foreground transition-colors peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  {option}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <p id={errorId} className={cn("mt-2 min-h-5 text-sm font-semibold", showError ? "text-destructive" : "text-muted-foreground")}>
          {showError && !check.ok ? check.message : ""}
        </p>
      </div>

      <fieldset className="mt-3">
        <legend className="text-sm font-extrabold text-primary">Your goal</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {GOAL_ORDER.map((key) => {
            const option = GOALS[key];
            return (
              <label key={key} className="relative block">
                <input
                  type="radio"
                  name={`${ids}-goal`}
                  value={key}
                  checked={goal === key}
                  onChange={() => {
                    start();
                    setGoal(key);
                  }}
                  className="peer sr-only"
                />
                <span className="flex h-full cursor-pointer flex-col rounded-2xl border-2 border-border bg-background px-4 py-3.5 transition-colors hover:border-accent peer-checked:border-primary peer-checked:bg-secondary peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-base font-extrabold leading-tight text-primary">{option.label}</span>
                    <span className="shrink-0 text-xs font-bold tabular-nums text-accent-foreground">
                      {option.min}-{option.max.toFixed(1)}g/kg
                    </span>
                  </span>
                  <span className="mt-1 text-sm leading-snug text-muted-foreground">{option.body}</span>
                  {option.note ? (
                    <span className="mt-1.5 text-xs font-semibold leading-snug text-primary/80">{option.note}</span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="text-sm font-extrabold text-primary">
          How many meals/snacks do you usually spread protein across?
        </legend>
        <div className="mt-2 grid grid-cols-3 gap-3">
          {MEAL_OPTIONS.map((count) => (
            <label key={count} className="relative">
              <input
                type="radio"
                name={`${ids}-meals`}
                value={count}
                checked={meals === count}
                onChange={() => {
                  start();
                  setMeals(count);
                }}
                className="peer sr-only"
              />
              <span className="flex h-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-border bg-background text-lg font-extrabold text-primary transition-colors hover:border-accent peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                {count}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <ProteinResultCard result={result} waiting={!goal ? "goal" : !check.ok ? "weight" : null} />
    </div>
  );
}

function ProteinResultCard({
  result,
  waiting,
}: {
  result: ReturnType<typeof calculateProtein> | null;
  waiting: "goal" | "weight" | null;
}) {
  return (
    <div aria-live="polite" className="mt-6 min-h-[17rem] rounded-[1.6rem] bg-primary p-5 text-primary-foreground sm:p-6">
      {result ? (
        <div key={`${result.minimum}-${result.maximum}-${result.perMeal}`} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Your daily protein range</p>
          <p className="mt-2 text-5xl font-extrabold leading-none tabular-nums sm:text-6xl">
            {result.minimum}-{result.maximum}g
          </p>
          <p className="mt-4 text-base font-bold leading-snug">
            A practical target to start with: ~{result.target}g/day
          </p>
          <p className="mt-1 text-base leading-snug text-primary-foreground/85">
            Across {result.meals} meals: roughly {result.perMeal}g per meal
          </p>
          <div className="mt-5" aria-hidden>
            <div className="relative h-2.5 rounded-full bg-gradient-to-r from-accent/40 via-accent to-accent/40">
              <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-primary bg-primary-foreground" />
            </div>
            <div className="mt-2 flex justify-between text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-primary-foreground/75">
              <span>Lower target</span>
              <span>Upper target</span>
            </div>
          </div>
          <p className="mt-4 text-sm leading-snug text-primary-foreground/85">
            You don't need to hit this number perfectly every day. Consistency matters more than being exact.
          </p>
        </div>
      ) : (
        <div className="flex h-full min-h-[15rem] flex-col justify-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-accent">Your daily protein range</p>
          <p className="mt-2 text-5xl font-extrabold leading-none text-primary-foreground/30">--g</p>
          <p className="mt-4 text-base leading-snug text-primary-foreground/85">
            {waiting === "goal"
              ? "Pick a goal above and your range appears here."
              : "Add your weight and your range appears here."}
          </p>
        </div>
      )}
    </div>
  );
}

/** The follow-on step under the calculator: make the number tangible, then point to the scanner. */
export function ProteinResultCta() {
  return (
    <div className="mt-6 rounded-[2rem] border border-border bg-surface p-5 sm:p-7">
      <h3 className="text-xl font-extrabold leading-tight text-primary sm:text-2xl">
        Now, what does that actually look like in food?
      </h3>
      <div className="mt-4 flex flex-col items-stretch gap-3 sm:items-start">
        <Button asChild className="h-auto min-h-12 whitespace-normal rounded-full px-6 py-3 text-base font-bold">
          <a href="#protein-in-food" onClick={() => track("protein_food_example_clicked")}>
            Show me 120g of protein in food
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </Button>
        <Button asChild variant="outline" className="h-auto min-h-12 whitespace-normal rounded-full border-primary px-6 py-3 text-base font-bold text-primary">
          <Link to="/scan" onClick={() => track("protein_scanner_cta_clicked", { location: "calculator" })}>
            <ScanLine className="h-4 w-4" aria-hidden />
            Scan my protein foods with Sláinte
          </Link>
        </Button>
      </div>
      <p className="mt-5 text-sm leading-relaxed text-foreground/80 sm:text-base">
        This calculator provides general guidance for healthy adults aged 18+. Individual requirements can vary. If you are pregnant, breastfeeding, under 18, have a medical condition affecting nutrition or protein requirements, or have been advised to follow a specific diet, speak with an appropriate healthcare professional or registered dietitian.
      </p>
    </div>
  );
}
