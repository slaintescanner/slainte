import {
  Beef,
  Candy,
  CheckCircle2,
  Droplet,
  FlaskConical,
  Flame,
  Soup,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import kineticaMilkshake from "@/assets/kinetica-chocolate.webp.asset.json";
import muscleMilkImage from "@/assets/muscle-milk.jpg.asset.json";
import { useCountUp } from "@/hooks/use-reveal";

type NutrientRow = {
  icon: LucideIcon;
  label: string;
  verdict: string;
  context: string;
  value: string;
  status: "free" | "low" | "high";
};

const positiveRows: NutrientRow[] = [
  {
    icon: Flame,
    label: "Energy",
    verdict: "Light in energy",
    context: "3% of daily energy.",
    value: "59 kcal",
    status: "free",
  },
  {
    icon: Candy,
    label: "Sugars",
    verdict: "Low in sugars",
    context: "4% of daily sugar intake.",
    value: "3.9 g",
    status: "free",
  },
  {
    icon: Droplet,
    label: "Saturated fat",
    verdict: "Low in saturated fat",
    context: "2% of the daily limit.",
    value: "0.3 g",
    status: "free",
  },
  {
    icon: Soup,
    label: "Salt",
    verdict: "Low in salt",
    context: "3% of the daily salt limit.",
    value: "0.18 g",
    status: "free",
  },
];

const watchRows: NutrientRow[] = [
  {
    icon: Beef,
    label: "Protein",
    verdict: "A decent amount of protein",
    context: "15% of daily protein needs.",
    value: "7.6 g",
    status: "low",
  },
];

/** Muscle Milk Protein Shake, barcode 0876063002813 — 10 additives on the label. */
const shakeAdditives = [
  {
    name: "E950 Acesulfame K",
    kind: "sweetener",
    copy: "High-intensity sweetener. Sláinte flags sweetening agents so you can judge the whole product.",
  },
  {
    name: "E955 Sucralose",
    kind: "sweetener",
    copy: "High-intensity sweetener. Two sweeteners together carry a bigger penalty than one.",
  },
  {
    name: "E407 Carrageenan",
    kind: "thickener",
    copy: "Seaweed-derived thickener. Flagged for awareness because carrageenan forms are often confused.",
  },
  {
    name: "E452 Polyphosphates",
    kind: "emulsifying salt",
    copy: "Functional additive used to hold the drink together. Worth knowing it is there.",
  },
];

const statusDotClass: Record<NutrientRow["status"], string> = {
  free: "bg-risk-free",
  low: "bg-risk-low",
  high: "bg-risk-high",
};

function StatusDot({ status }: { status: NutrientRow["status"] }) {
  return <span className={`size-2.5 rounded-full ${statusDotClass[status]}`} aria-hidden />;
}

function DemoRow({ row }: { row: NutrientRow }) {
  const Icon = row.icon;
  return (
    <div className="grid grid-cols-[20px_1fr_auto_10px] items-center gap-2 border-b border-border py-2 last:border-0">
      <Icon className="size-4 text-muted-foreground" strokeWidth={2} aria-hidden />
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold leading-tight text-primary">{row.label}</p>
        <p className="mt-0.5 text-[9px] leading-tight text-muted-foreground">{row.verdict}</p>
        <p className="mt-0.5 text-[8px] leading-tight text-muted-foreground">{row.context}</p>
      </div>
      <span className="whitespace-nowrap text-[10px] font-extrabold text-primary">{row.value}</span>
      <StatusDot status={row.status} />
    </div>
  );
}

function ResultScreen() {
  const { ref, value } = useCountUp(74, 900);

  return (
    <div className="flex h-full flex-col items-center bg-background px-3 pb-3 pt-4 text-center">
      <div className="flex h-[110px] w-[108px] items-center justify-center overflow-hidden rounded-[1.8rem] border border-border bg-card">
        <img
          src={kineticaMilkshake.url}
          alt="Kinetica High Protein Milkshake – Chocolate"
          className="h-full w-full scale-[1.3] object-contain object-center"
        />
      </div>
      <p className="mt-3 max-w-[210px] text-base font-extrabold leading-tight text-primary">
        Kinetica High Protein Milkshake
      </p>
      <p className="mt-1 text-[10px] font-bold text-primary/80">Kinetica Sports</p>

      <div className="mt-4 flex w-full flex-1 flex-col items-center rounded-[1.7rem] border border-border bg-card px-3 py-4">
        <div className="flex size-[104px] flex-col items-center justify-center rounded-full border-[5px] border-risk-free bg-background">
          <span ref={ref} className="text-4xl font-extrabold leading-none text-risk-free tabular-nums">
            {value}
          </span>
          <span className="mt-0.5 text-[9px] font-bold text-primary">/100</span>
        </div>
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-primary">Sláinte score</p>
        <p className="mt-1 text-lg font-extrabold text-risk-free">Good</p>
        <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted-foreground">
          <CheckCircle2 className="size-3 text-risk-free" aria-hidden />
          A solid everyday choice.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {['Light in energy', 'Low in sugars', 'Low in salt'].map((item) => (
            <span key={item} className="rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function InsideScreen() {
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <h3 className="text-sm font-extrabold text-primary">
        What’s inside <span className="text-[9px] font-medium text-muted-foreground">(per 100 ml)</span>
      </h3>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        <h4 className="border-b-2 border-risk-free pb-2 text-[10px] font-extrabold text-risk-free">The Good Stuff</h4>
        {positiveRows.map((row) => <DemoRow key={row.label} row={row} />)}
      </section>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        <h4 className="border-b-2 border-risk-low pb-2 text-[10px] font-extrabold text-risk-low">Watch out for</h4>
        {watchRows.map((row) => <DemoRow key={row.label} row={row} />)}
        <div className="grid grid-cols-[20px_1fr_auto_10px] items-center gap-2 border-t border-border py-2">
          <FlaskConical className="size-4 text-muted-foreground" aria-hidden />
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-primary">Additives</p>
            <p className="truncate text-[8px] text-muted-foreground">No attention flags</p>
          </div>
          <span className="text-[10px] font-extrabold text-primary">4</span>
          <StatusDot status="low" />
        </div>
      </section>
    </div>
  );
}

function ShakeScoreScreen() {
  const { ref, value } = useCountUp(46, 900);

  return (
    <div className="flex h-full flex-col items-center bg-background px-3 pb-3 pt-4 text-center">
      <div className="flex h-[110px] w-[108px] items-center justify-center overflow-hidden rounded-[1.8rem] border border-border bg-card">
        <img
          src={muscleMilkImage.url}
          alt="Muscle Milk Protein Shake bottle"
          className="h-full w-full object-contain p-1.5"
        />
      </div>
      <p className="mt-3 max-w-[210px] text-base font-extrabold leading-tight text-primary">
        Muscle Milk Protein Shake
      </p>
      <p className="mt-1 text-[10px] font-bold text-primary/80">Muscle Milk</p>

      <div className="mt-4 flex w-full flex-1 flex-col items-center rounded-[1.7rem] border border-border bg-card px-3 py-4">
        <div className="flex size-[104px] flex-col items-center justify-center rounded-full border-[5px] border-risk-moderate bg-background">
          <span ref={ref} className="text-4xl font-extrabold leading-none text-risk-moderate tabular-nums">
            {value}
          </span>
          <span className="mt-0.5 text-[9px] font-bold text-primary">/100</span>
        </div>
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-primary">Sláinte score</p>
        <p className="mt-1 text-lg font-extrabold text-risk-moderate">Poor</p>
        <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted-foreground">
          <TriangleAlert className="size-3 text-risk-moderate" aria-hidden />
          Best kept occasional.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            High in protein
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            10 additives <span className="size-1.5 rounded-full bg-risk-moderate" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            2 sweeteners <span className="size-1.5 rounded-full bg-risk-low" aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}

function ShakeAdditivesScreen() {
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <div className="grid grid-cols-[20px_1fr_auto_10px] items-center gap-2 rounded-[1.5rem] border border-border bg-card px-3 py-2.5">
        <FlaskConical className="size-4 text-muted-foreground" aria-hidden />
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold text-primary">Additives</p>
          <p className="truncate text-[8px] text-muted-foreground">Two sweeteners in one drink</p>
        </div>
        <span className="text-[10px] font-extrabold text-primary">10</span>
        <span className="size-2.5 rounded-full bg-risk-moderate" aria-hidden />
      </div>

      <div className="mt-2.5 space-y-2">
        {shakeAdditives.map((item) => (
          <div key={item.name} className="rounded-[1.25rem] border border-risk-low/40 bg-card px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-primary">{item.name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[9px] font-bold text-risk-low">
              <TriangleAlert className="size-3" aria-hidden />
              Worth knowing
              <span className="font-medium text-muted-foreground">{item.kind}</span>
            </p>
            <p className="mt-1 text-[8px] leading-snug text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroPhoneDemo() {
  return (
    <div className="relative h-full overflow-hidden bg-background">
      <div className="slainte-cycle4 slainte-cycle4-1 absolute inset-0">
        <ResultScreen />
      </div>
      <div className="slainte-cycle4 slainte-cycle4-2 absolute inset-0" aria-hidden="true">
        <InsideScreen />
      </div>
      <div className="slainte-cycle4 slainte-cycle4-3 absolute inset-0" aria-hidden="true">
        <ShakeScoreScreen />
      </div>
      <div className="slainte-cycle4 slainte-cycle4-4 absolute inset-0" aria-hidden="true">
        <ShakeAdditivesScreen />
      </div>
    </div>
  );
}
