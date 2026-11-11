import {
  Beef,
  Candy,
  CheckCircle2,
  Droplet,
  Flame,
  FlaskConical,
  Soup,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import taytoImage from "@/assets/tayto-cheese-onion.webp.asset.json";
import { useCountUp, useReveal } from "@/hooks/use-reveal";

type Row = {
  icon: LucideIcon;
  label: string;
  verdict: string;
  context: string;
  value: string;
  dot: string;
};

const goodRows: Row[] = [
  {
    icon: Candy,
    label: "Sugars",
    verdict: "Low in sugars",
    context: "2% of daily sugar intake.",
    value: "2 g",
    dot: "bg-risk-free",
  },
];

const watchRows: Row[] = [
  {
    icon: Soup,
    label: "Salt",
    verdict: "Salt is on the high side",
    context: "66% of the daily salt limit.",
    value: "3.94 g",
    dot: "bg-risk-high",
  },
  {
    icon: Flame,
    label: "Energy",
    verdict: "Fairly energy dense",
    context: "26% of daily energy.",
    value: "523 kcal",
    dot: "bg-risk-moderate",
  },
  {
    icon: Droplet,
    label: "Saturated fat",
    verdict: "A moderate amount of saturated fat",
    context: "14% of the daily limit.",
    value: "2.86 g",
    dot: "bg-risk-low",
  },
  {
    icon: Wheat,
    label: "Fibre",
    verdict: "A decent amount of fibre",
    context: "14% of the daily fibre target.",
    value: "4.29 g",
    dot: "bg-risk-low",
  },
  {
    icon: Beef,
    label: "Protein",
    verdict: "A decent amount of protein",
    context: "13% of daily protein needs.",
    value: "6.29 g",
    dot: "bg-risk-low",
  },
];

const additives = [
  {
    name: "E100 Curcumin",
    kind: "colour",
    copy: "Colouring agent based on a naturally occurring pigment or plant-derived source.",
  },
  {
    name: "E160c Paprika extract",
    kind: "colour",
    copy: "Colouring agent based on a naturally occurring pigment or plant-derived source.",
  },
  {
    name: "E392 Extracts of rosemary",
    kind: "antioxidant",
    copy: "Functional additive used as an antioxidant. Sláinte weighs any specific flags separately.",
  },
];

function DemoRow({ row }: { row: Row }) {
  const Icon = row.icon;
  return (
    <div className="grid grid-cols-[18px_1fr_auto_10px] items-center gap-2 border-b border-border py-1.5 last:border-0">
      <Icon className="size-3.5 text-muted-foreground" strokeWidth={2} aria-hidden />
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold leading-tight text-primary">{row.label}</p>
        <p className="mt-0.5 text-[9px] leading-tight text-muted-foreground">{row.verdict}</p>
        <p className="mt-0.5 text-[8px] leading-tight text-muted-foreground">{row.context}</p>
      </div>
      <span className="whitespace-nowrap text-[10px] font-extrabold text-primary">{row.value}</span>
      <span className={`size-2.5 rounded-full ${row.dot}`} aria-hidden />
    </div>
  );
}

function ScoreScreen() {
  const { ref, value } = useCountUp(21, 900);
  return (
    <div className="flex h-full flex-col items-center bg-background px-3 pb-3 pt-4 text-center">
      <div className="flex h-[104px] w-[100px] items-center justify-center overflow-hidden rounded-[1.8rem] border border-border bg-card">
        <img
          src={taytoImage.url}
          alt="Tayto Cheese &amp; Onion crisps bag"
          className="h-full w-full object-contain p-1"
        />
      </div>
      <p className="mt-3 max-w-[210px] text-base font-extrabold leading-tight text-primary">
        Tayto Cheese &amp; Onion
      </p>
      <p className="mt-1 text-[10px] font-bold text-primary/80">Tayto Snacks</p>

      <div className="mt-3 flex w-full flex-1 flex-col items-center rounded-[1.7rem] border border-border bg-card px-3 py-4">
        <div className="flex size-[100px] flex-col items-center justify-center rounded-full border-[5px] border-risk-high bg-background">
          <span ref={ref} className="text-4xl font-extrabold leading-none text-risk-high tabular-nums">
            {value}
          </span>
          <span className="mt-0.5 text-[9px] font-bold text-primary">/100</span>
        </div>
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-primary">Sláinte score</p>
        <p className="mt-1 text-lg font-extrabold text-risk-high">Bad</p>
        <p className="mt-1 flex items-center gap-1.5 text-[9px] text-muted-foreground">
          <CheckCircle2 className="size-3 text-risk-high" aria-hidden />
          Avoid.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            Low in sugars
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            3 additives <span className="size-1.5 rounded-full bg-risk-low" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            Too caloric <span className="size-1.5 rounded-full bg-risk-moderate" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            Too salty <span className="size-1.5 rounded-full bg-risk-high" aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}

function InsideScreen() {
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <h3 className="text-sm font-extrabold text-primary">
        What&apos;s inside <span className="text-[9px] font-medium text-muted-foreground">(per 100 g)</span>
      </h3>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        <h4 className="border-b-2 border-risk-free pb-1.5 text-[10px] font-extrabold text-risk-free">
          The Good Stuff
        </h4>
        {goodRows.map((row) => (
          <DemoRow key={row.label} row={row} />
        ))}
      </section>

      <section className="mt-2.5 rounded-[1.5rem] border border-border bg-card px-3 py-2">
        <h4 className="border-b-2 border-risk-moderate pb-1.5 text-[10px] font-extrabold text-risk-moderate">
          Watch out for
        </h4>
        {watchRows.map((row) => (
          <DemoRow key={row.label} row={row} />
        ))}
      </section>
    </div>
  );
}

function AdditivesScreen() {
  return (
    <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-5 text-left">
      <div className="grid grid-cols-[18px_1fr_auto_10px] items-center gap-2 rounded-[1.5rem] border border-border bg-card px-3 py-2.5">
        <FlaskConical className="size-3.5 text-muted-foreground" aria-hidden />
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold text-primary">Additives</p>
          <p className="truncate text-[8px] text-muted-foreground">Additives with no attention flags</p>
        </div>
        <span className="text-[10px] font-extrabold text-primary">3</span>
        <span className="size-2.5 rounded-full bg-risk-low" aria-hidden />
      </div>

      <div className="mt-2.5 space-y-2">
        {additives.map((item) => (
          <div key={item.name} className="rounded-[1.25rem] border border-risk-free/40 bg-card px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-primary">{item.name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[9px] font-bold text-risk-free">
              <CheckCircle2 className="size-3" aria-hidden />
              No attention flags
              <span className="font-medium text-muted-foreground">{item.kind}</span>
            </p>
            <p className="mt-1 text-[8px] leading-snug text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AiPhoneDemo() {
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
        <InsideScreen />
      </div>
      <div className="slainte-cycle slainte-cycle-3 absolute inset-0" aria-hidden="true">
        <AdditivesScreen />
      </div>
    </div>
  );
}
