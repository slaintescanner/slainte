import { Info } from "lucide-react";
import doveImage from "@/assets/dove-body-wash.jpg.asset.json";
import { useCountUp, useReveal } from "@/hooks/use-reveal";

/**
 * Real Dove Deep Clean Body Wash label (barcode 0011111014145), run through the
 * Sláinte cosmetic ingredient path: 15 / 100, Bad. Nothing here is invented.
 */
const ingredients: Array<{
  name: string;
  risk: string;
  dot: string;
  text: string;
  effect?: string;
}> = [
  {
    name: "DMDM Hydantoin",
    risk: "High risk",
    dot: "bg-risk-high",
    text: "text-risk-high",
    effect: "Slowly gives off formaldehyde, which irritates skin and airways.",
  },
  {
    name: "Methylisothiazolinone",
    risk: "High risk",
    dot: "bg-risk-high",
    text: "text-risk-high",
    effect: "A leading cause of itchy, red contact allergy that keeps flaring.",
  },
  { name: "Parfum", risk: "Moderate risk", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  { name: "Cocamide MEA", risk: "Moderate risk", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  { name: "CI 77499", risk: "Moderate risk", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  { name: "Sodium Laureth Sulfate", risk: "Low risk", dot: "bg-risk-low", text: "text-risk-low" },
  { name: "Tetrasodium EDTA", risk: "Low risk", dot: "bg-risk-low", text: "text-risk-low" },
  { name: "Water", risk: "No risk", dot: "bg-risk-free", text: "text-risk-free" },
];


const summaryRows: Array<{ label: string; count: number; dot: string }> = [
  { label: "High risk", count: 2, dot: "bg-risk-high" },
  { label: "Worth watching", count: 6, dot: "bg-risk-moderate" },
  { label: "Low risk", count: 5, dot: "bg-risk-low" },
  { label: "No risk", count: 4, dot: "bg-risk-free" },
];

function ProductHeader() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-[74px] w-[58px] shrink-0 items-center justify-center overflow-hidden rounded-[1.1rem] border border-border bg-card">
        <img
          src={doveImage.url}
          alt="Dove Deep Clean body wash bottle"
          className="h-full w-full object-contain p-0.5"
        />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-extrabold leading-tight text-primary">Deep Clean Body Wash</p>
        <p className="text-[9px] font-bold text-muted-foreground">Dove</p>
      </div>
    </div>
  );
}

function ScoreScreen() {
  const { ref, value } = useCountUp(15, 900);
  return (
    <div className="flex h-full flex-col items-center bg-background px-3 pb-3 pt-4 text-center">
      <div className="flex h-[104px] w-[86px] items-center justify-center overflow-hidden rounded-[1.6rem] border border-border bg-card">
        <img
          src={doveImage.url}
          alt="Dove Deep Clean body wash bottle"
          className="h-full w-full object-contain p-1"
        />
      </div>
      <p className="mt-3 max-w-[210px] text-base font-extrabold leading-tight text-primary">
        Deep Clean Body Wash
      </p>
      <p className="mt-1 text-[10px] font-bold text-primary/80">Dove</p>

      <div className="mt-3 flex w-full flex-1 flex-col items-center rounded-[1.7rem] border border-border bg-card px-3 py-4">
        <div className="flex size-[100px] flex-col items-center justify-center rounded-full border-[5px] border-risk-high bg-background">
          <span ref={ref} className="text-4xl font-extrabold leading-none text-risk-high tabular-nums">
            {value}
          </span>
          <span className="mt-0.5 text-[9px] font-bold text-primary">/100</span>
        </div>
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-primary">Sláinte score</p>
        <p className="mt-1 text-lg font-extrabold text-risk-high">Bad</p>
        <p className="mt-2 max-w-[190px] text-[9px] leading-snug text-muted-foreground">
          Scored on the ingredient list. There is no nutrition panel on a wash.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            2 high risk <span className="size-1.5 rounded-full bg-risk-high" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            4 synthetic colours <span className="size-1.5 rounded-full bg-risk-moderate" aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}

function IngredientsScreen() {
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <ProductHeader />
      <h4 className="mt-3 text-[10px] font-extrabold text-primary">Ingredients</h4>
      <div className="mt-1">
        {ingredients.map((item) => (
          <div
            key={item.name}
            className="grid grid-cols-[1fr_12px] items-center gap-2 border-b border-border py-1.5 last:border-0"
          >
            <div className="min-w-0">
              <p className="truncate text-[10px] font-extrabold leading-tight text-primary">
                {item.name}
              </p>
              <p className={`mt-0.5 flex items-center gap-1 text-[8px] font-bold ${item.text}`}>
                <span className={`size-1.5 rounded-full ${item.dot}`} aria-hidden />
                {item.risk}
              </p>
              {item.effect ? (
                <p className="mt-0.5 text-[7.5px] leading-snug text-muted-foreground">
                  {item.effect}
                </p>
              ) : null}
            </div>

            <Info className="size-3 text-muted-foreground" aria-hidden />
          </div>
        ))}
      </div>
    </div>
  );
}

function InsideScreen() {
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <h3 className="text-sm font-extrabold text-primary">What&apos;s inside</h3>
      <p className="mt-0.5 text-[9px] font-bold text-muted-foreground">
        17 ingredients on the label
      </p>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        {summaryRows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-2 border-b border-border py-2 last:border-0"
          >
            <span className="flex items-center gap-2 text-[10px] font-extrabold text-primary">
              <span className={`size-2 rounded-full ${row.dot}`} aria-hidden />
              {row.label}
            </span>
            <span className="text-[10px] font-extrabold tabular-nums text-primary">{row.count}</span>
          </div>
        ))}
      </section>

      <p className="mt-2.5 rounded-[1.25rem] border border-border bg-card px-3 py-2.5 text-[9px] leading-snug text-muted-foreground">
        2 ingredients on this label carry a high-risk flag, starting with DMDM Hydantoin. That is
        what holds the score down.
      </p>
    </div>
  );
}

export function CosmeticPhoneDemo() {
  const { ref, shown } = useReveal();
  return (
    <div
      ref={ref}
      className={`relative h-full overflow-hidden bg-background ${shown ? "slainte-cycle-run" : "slainte-cycle-wait"}`}
    >
      <div className="slainte-cycle slainte-cycle-1 absolute inset-0">
        <ScoreScreen />
      </div>
      <div className="slainte-cycle slainte-cycle-2 absolute inset-0" aria-hidden="true">
        <IngredientsScreen />
      </div>
      <div className="slainte-cycle slainte-cycle-3 absolute inset-0" aria-hidden="true">
        <InsideScreen />
      </div>
    </div>
  );
}
