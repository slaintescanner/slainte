import { cn } from "@/lib/utils";
import { useCountUp } from "@/hooks/use-reveal";

export function ScoreBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-accent-foreground">
      {label}
    </span>
  );
}

/** The Nura score screen shown inside phone mockups. */
export function ScoreScreen({
  score,
  verdict,
  product,
  highlights,
  why,
  className,
}: {
  score: number;
  verdict: string;
  product: string;
  highlights: string[];
  why: string;
  className?: string | undefined;
}) {
  const { ref, value } = useCountUp(score);

  return (
    <div className={cn("flex h-full flex-col gap-4 bg-background p-5", className)}>
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <span>Nura score</span>
        <span>Scanned</span>
      </div>

      <div className="rounded-3xl bg-surface p-5 text-center">
        <span
          ref={ref}
          className="block text-6xl font-extrabold leading-none text-primary tabular-nums"
        >
          {value}
        </span>
        <div className="mt-3 flex justify-center">
          <ScoreBadge label={verdict} />
        </div>
        <p className="mt-3 text-sm font-bold text-foreground">{product}</p>
      </div>

      <ul className="space-y-2">
        {highlights.map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 rounded-2xl bg-card px-3 py-2.5 text-sm font-semibold text-primary shadow-soft"
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-auto rounded-2xl border border-border p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          Why?
        </p>
        <p className="mt-1 text-xs leading-relaxed text-foreground">{why}</p>
      </div>
    </div>
  );
}

export function PhoneMockup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string | undefined;
}) {
  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[320px] rounded-[3rem] border border-border bg-card p-3 shadow-lift",
        className,
      )}
    >
      <div className="relative aspect-[9/18.5] overflow-hidden rounded-[2.4rem] bg-background">
        <div className="absolute left-1/2 top-2 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-border" />
        <div className="h-full pt-5">{children}</div>
      </div>
    </div>
  );
}
