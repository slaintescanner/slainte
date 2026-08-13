import { cn } from "@/lib/utils";
import { useCountUp } from "@/hooks/use-reveal";

export function ScoreBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-accent px-5 py-2 text-lg font-extrabold uppercase tracking-[0.16em] text-accent-foreground sm:text-xl">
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
    <div className={cn("flex h-full flex-col gap-4 bg-background p-5 text-center", className)}>
      <div className="flex items-center justify-between text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
        <span>Nura score</span>
        <span>Scanned</span>
      </div>

      <div className="rounded-3xl bg-surface p-5">
        <span
          ref={ref}
          className="block text-[5.5rem] font-extrabold leading-none text-primary tabular-nums"
        >
          {value}
        </span>
        <div className="mt-4 flex justify-center">
          <span className="rounded-full bg-accent px-4 py-1.5 text-base font-extrabold uppercase tracking-[0.14em] text-accent-foreground">
            {verdict}
          </span>
        </div>
        <p className="mt-4 text-2xl font-bold text-primary">{product}</p>
      </div>

      <ul className="space-y-2.5">
        {highlights.map((item) => (
          <li
            key={item}
            className="flex items-center justify-center gap-2.5 rounded-2xl bg-card px-4 py-3.5 text-lg font-semibold text-primary shadow-soft"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-auto rounded-2xl border border-border p-4">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-muted-foreground">Why?</p>
        <p className="mt-2 text-base leading-snug text-primary">{why}</p>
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
        "relative mx-auto w-full max-w-[340px] rounded-[3rem] border border-border bg-card p-3 shadow-lift",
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
