import {
  Beef,
  Candy,
  CheckCircle2,
  Droplet,
  FlaskConical,
  Flame,
  Soup,
  type LucideIcon,
} from "lucide-react";
import kineticaMilkshake from "@/assets/kinetica-chocolate.webp.asset.json";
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
  const { ref, value } = useCountUp(34, 900);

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
        Kinetica Sports High Protein Milkshake
      </p>
      <p className="mt-1 text-[10px] font-bold text-primary/80">Kinetica Sports</p>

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
          <CheckCircle2 className="size-3 text-risk-moderate" aria-hidden />
          Best kept occasional.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {['Light in energy', 'Low in sugars', 'Low in saturated fat'].map((item) => (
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
        What’s inside <span className="text-[9px] font-medium text-muted-foreground">(per 100 g)</span>
      </h3>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        <h4 className="border-b-2 border-risk-free pb-2 text-[10px] font-extrabold text-risk-free">The Good Stuff</h4>
        {positiveRows.map((row) => <DemoRow key={row.label} row={row} />)}
      </section>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        <h4 className="border-b-2 border-risk-moderate pb-2 text-[10px] font-extrabold text-risk-moderate">Watch out for</h4>
        {watchRows.map((row) => <DemoRow key={row.label} row={row} />)}
      </section>

      <div className="mt-2.5 grid grid-cols-[20px_1fr_auto_10px] items-center gap-2 rounded-[1.5rem] border border-border bg-card px-3 py-2.5">
        <FlaskConical className="size-4 text-muted-foreground" aria-hidden />
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold text-primary">Additives</p>
          <p className="truncate text-[8px] text-muted-foreground">No additives declared</p>
        </div>
        <span className="text-[10px] font-extrabold text-primary">0</span>
        <StatusDot status="free" />
      </div>
    </div>
  );
}

export function HeroPhoneDemo() {
  return (
    <div className="relative h-full overflow-hidden bg-background">
      <div className="slainte-demo-screen slainte-demo-screen-first absolute inset-0">
        <ResultScreen />
      </div>
      <div className="slainte-demo-screen slainte-demo-screen-second absolute inset-0" aria-hidden="true">
        <InsideScreen />
      </div>
    </div>
  );
}