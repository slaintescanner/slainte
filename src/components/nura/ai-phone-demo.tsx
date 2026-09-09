import {
  AlertTriangle,
  Beef,
  Candy,
  CheckCircle2,
  Droplet,
  Flame,
  FlaskConical,
  Soup,
  type LucideIcon,
} from "lucide-react";
import mmsImage from "@/assets/mms-peanut.jpg.asset.json";
import { useCountUp } from "@/hooks/use-reveal";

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
    icon: Soup,
    label: "Salt",
    verdict: "Low in salt",
    context: "2% of the daily salt limit.",
    value: "0.09 g",
    dot: "bg-risk-free",
  },
  {
    icon: Beef,
    label: "Protein",
    verdict: "Good source of protein",
    context: "19% of daily protein needs.",
    value: "9.7 g",
    dot: "bg-risk-free",
  },
];

const watchRows: Row[] = [
  {
    icon: Candy,
    label: "Sugars",
    verdict: "High in sugars",
    context: "59% of daily sugar intake.",
    value: "53.3 g",
    dot: "bg-risk-high",
  },
  {
    icon: Droplet,
    label: "Saturated fat",
    verdict: "High in saturated fat",
    context: "52% of the daily limit.",
    value: "10.4 g",
    dot: "bg-risk-high",
  },
  {
    icon: Flame,
    label: "Energy",
    verdict: "Fairly energy dense",
    context: "25% of daily energy.",
    value: "504 kcal",
    dot: "bg-risk-moderate",
  },
];

const additives: Array<{
  name: string;
  kind: string;
  copy: string;
  level: "high" | "low" | "none";
  chip?: string;
}> = [
  {
    name: "E171 Titanium dioxide",
    kind: "colour",
    copy: "Not currently authorised as a food additive in EU food categories. Kept on file so Sláinte still recognises the E-number.",
    level: "high",
    chip: "Additive to avoid",
  },
  {
    name: "E120 Cochineal; Carmine",
    kind: "colour",
    copy: "Colour derived from cochineal insects. The main flag is sourcing: it is not suitable for vegans.",
    level: "low",
    chip: "Animal derived",
  },
  {
    name: "E133 Brilliant Blue FCF",
    kind: "colour",
    copy: "Colouring agent used to alter or restore appearance. Sláinte separates colour function from overall product quality.",
    level: "low",
  },
  {
    name: "E160e Beta-apo-8'-carotenal",
    kind: "colour",
    copy: "Colouring agent used to alter or restore appearance. Sláinte separates colour function from overall product quality.",
    level: "low",
  },
];

const levelText: Record<"high" | "low" | "none", string> = {
  high: "text-risk-high",
  low: "text-risk-low",
  none: "text-risk-free",
};

const levelBorder: Record<"high" | "low" | "none", string> = {
  high: "border-risk-high/50",
  low: "border-risk-low/40",
  none: "border-risk-free/40",
};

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
  const { ref, value } = useCountUp(22, 900);
  return (
    <div className="flex h-full flex-col items-center bg-background px-3 pb-3 pt-4 text-center">
      <div className="flex h-[104px] w-[100px] items-center justify-center overflow-hidden rounded-[1.8rem] border border-border bg-card">
        <img
          src={mmsImage.url}
          alt="M&amp;M&apos;s Peanut"
          className="h-full w-full scale-105 object-contain p-1"
        />
      </div>
      <p className="mt-3 max-w-[210px] text-base font-extrabold leading-tight text-primary">
        M&amp;M&apos;s Peanut
      </p>
      <p className="mt-1 text-[10px] font-bold text-primary/80">M&amp;M&apos;s</p>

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
          <AlertTriangle className="size-3 text-risk-high" aria-hidden />
          Avoid.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            10 additives <span className="size-1.5 rounded-full bg-risk-high" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            Too sweet <span className="size-1.5 rounded-full bg-risk-high" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            Too much saturated fat <span className="size-1.5 rounded-full bg-risk-high" aria-hidden />
          </span>
          <span className="flex items-center gap-1 rounded-full border border-border bg-surface px-2.5 py-1 text-[8px] font-bold text-primary">
            Too caloric <span className="size-1.5 rounded-full bg-risk-moderate" aria-hidden />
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
        <h4 className="border-b-2 border-risk-high pb-1.5 text-[10px] font-extrabold text-risk-high">
          Watch out for
        </h4>
        {watchRows.map((row) => (
          <DemoRow key={row.label} row={row} />
        ))}
        <div className="grid grid-cols-[18px_1fr_auto_10px] items-center gap-2 border-t border-border py-1.5">
          <FlaskConical className="size-3.5 text-muted-foreground" aria-hidden />
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold leading-tight text-primary">Additives</p>
            <p className="mt-0.5 text-[9px] leading-tight text-muted-foreground">
              Contains additives to avoid
            </p>
          </div>
          <span className="text-[10px] font-extrabold text-primary">10</span>
          <span className="size-2.5 rounded-full bg-risk-high" aria-hidden />
        </div>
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
          <p className="truncate text-[8px] text-muted-foreground">Contains additives to avoid</p>
        </div>
        <span className="text-[10px] font-extrabold text-primary">10</span>
        <span className="size-2.5 rounded-full bg-risk-high" aria-hidden />
      </div>

      <div className="mt-2.5 space-y-2">
        {additives.map((item) => (
          <div
            key={item.name}
            className={`rounded-[1.25rem] border bg-card px-3 py-2 ${levelBorder[item.level]}`}
          >
            <p className="text-[10px] font-extrabold text-primary">{item.name}</p>
            <p className={`mt-0.5 flex items-center gap-1.5 text-[9px] font-bold ${levelText[item.level]}`}>
              {item.level === "high" ? (
                <AlertTriangle className="size-3" aria-hidden />
              ) : (
                <CheckCircle2 className="size-3" aria-hidden />
              )}
              {item.chip ?? "No attention flags"}
              <span className="font-medium text-muted-foreground">{item.kind}</span>
            </p>
            <p className="mt-0.5 text-[8px] leading-snug text-muted-foreground">{item.copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AiPhoneDemo() {
  return (
    <div className="relative h-full overflow-hidden bg-background">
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
