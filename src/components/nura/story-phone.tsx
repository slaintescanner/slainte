import { PhoneMockup } from "./phone-mockup";
import { useCountUp } from "@/hooks/use-reveal";
import { cn } from "@/lib/utils";

/**
 * Floating phone visuals for the Story page. Every product, score, reason and
 * ingredient here comes from a real barcode scanned through Sláinte itself:
 *   - Fulfil Chocolate Brownie Vitamin & Protein Bar (5391532122168): 24 / Bad
 *   - Oreo Original (7622300336738): 24 / Bad
 *   - Flahavan's Irish Multi-Seed Porridge Oats (5099801006316): 75 / Excellent
 * Nothing is invented.
 */

type Band = "high" | "moderate" | "low" | "free";

const bandStyles: Record<Band, { ring: string; text: string; dot: string }> = {
  high: { ring: "border-risk-high", text: "text-risk-high", dot: "bg-risk-high" },
  moderate: { ring: "border-risk-moderate", text: "text-risk-moderate", dot: "bg-risk-moderate" },
  low: { ring: "border-risk-low", text: "text-risk-low", dot: "bg-risk-low" },
  free: { ring: "border-risk-free", text: "text-risk-free", dot: "bg-risk-free" },
};

const bandTints: Record<Band, { blob: string; ring: string }> = {
  high: { blob: "bg-risk-high/15", ring: "border-risk-high/25" },
  moderate: { blob: "bg-risk-moderate/15", ring: "border-risk-moderate/25" },
  low: { blob: "bg-risk-low/15", ring: "border-risk-low/25" },
  free: { blob: "bg-risk-free/15", ring: "border-risk-free/25" },
};

function FloatFrame({
  children,
  className,
  band,
}: {
  children: React.ReactNode;
  className?: string | undefined;
  band?: Band | undefined;
}) {
  const tint = band ? bandTints[band] : { blob: "bg-accent/30", ring: "border-accent/50" };
  return (
    <div className={cn("relative mx-auto w-full max-w-[260px]", className)}>
      {/* layered depth shapes behind the phone */}
      <div
        className={cn("absolute -inset-12 -z-10 rounded-full blur-3xl", tint.blob)}
        aria-hidden
      />
      <div
        className={cn("absolute -right-14 -top-14 -z-10 size-44 rounded-full border-[6px]", tint.ring)}
        aria-hidden
      />
      <div
        className={cn("absolute -bottom-16 -left-16 -z-10 size-52 rounded-full", tint.blob)}
        aria-hidden
      />
      <div
        className="absolute inset-x-6 bottom-2 h-10 rounded-[50%] bg-primary/15 blur-xl"
        aria-hidden
      />
      <PhoneMockup className="max-w-[260px]">{children}</PhoneMockup>
    </div>
  );
}

export function StoryScorePhone({
  image,
  alt,
  product,
  brand,
  score,
  verdict,
  band,
  reasons,
}: {
  image: string;
  alt: string;
  product: string;
  brand: string;
  score: number;
  verdict: string;
  band: Band;
  reasons: string[];
}) {
  const { ref, value } = useCountUp(score, 900);
  const style = bandStyles[band];

  return (
    <FloatFrame band={band}>
      <div className="flex h-full flex-col items-center bg-background px-3 pb-3 pt-4 text-center">
        <div className="flex h-[104px] w-[86px] items-center justify-center overflow-hidden rounded-[1.6rem] border border-border bg-card">
          <img src={image} alt={alt} loading="lazy" className="h-full w-full object-contain p-1" />
        </div>
        <p className="mt-3 max-w-[210px] text-sm font-extrabold leading-tight text-primary">{product}</p>
        <p className="mt-1 text-[10px] font-bold text-primary/80">{brand}</p>

        <div className="mt-3 flex w-full flex-1 flex-col items-center rounded-[1.7rem] border border-border bg-card px-3 py-4">
          <div className={cn("flex size-[96px] flex-col items-center justify-center rounded-full border-[5px] bg-background", style.ring)}>
            <span ref={ref} className={cn("text-4xl font-extrabold leading-none tabular-nums", style.text)}>
              {value}
            </span>
            <span className="mt-0.5 text-[9px] font-bold text-primary">/100</span>
          </div>
          <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-primary">Sláinte score</p>
          <p className={cn("mt-1 text-lg font-extrabold", style.text)}>{verdict}</p>
          <ul className="mt-3 w-full space-y-1.5 text-left">
            {reasons.map((reason) => (
              <li
                key={reason}
                className="flex items-start gap-1.5 rounded-xl bg-surface px-2.5 py-1.5 text-[9px] font-semibold leading-snug text-primary"
              >
                <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", style.dot)} aria-hidden />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </FloatFrame>
  );
}

export function StoryIngredientsPhone({
  image,
  alt,
  product,
  brand,
  rows,
}: {
  image: string;
  alt: string;
  product: string;
  brand: string;
  rows: Array<{ name: string; role: string; band: Band }>;
}) {
  return (
    <FloatFrame>
      <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-4 text-left">
        <div className="flex items-center gap-3">
          <div className="flex h-[70px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-[1.1rem] border border-border bg-card">
            <img src={image} alt={alt} loading="lazy" className="h-full w-full object-contain p-0.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold leading-tight text-primary">{product}</p>
            <p className="text-[9px] font-bold text-muted-foreground">{brand}</p>
          </div>
        </div>

        <h4 className="mt-3 text-[10px] font-extrabold text-primary">What's inside</h4>
        <div className="mt-1">
          {rows.map((row) => (
            <div
              key={row.name}
              className="grid grid-cols-[1fr_10px] items-center gap-2 border-b border-border py-[7px] last:border-0"
            >
              <div className="min-w-0">
                <p className="truncate text-[10px] font-extrabold leading-tight text-primary">{row.name}</p>
                <p className={cn("mt-0.5 text-[8px] font-bold", bandStyles[row.band].text)}>{row.role}</p>
              </div>
              <span className={cn("size-2 rounded-full", bandStyles[row.band].dot)} aria-hidden />
            </div>
          ))}
        </div>
      </div>
    </FloatFrame>
  );
}

/**
 * Cosmetic phone: score circle plus the ingredient breakdown with the same
 * coloured risk dots the app uses in its "Watch out for" list.
 */
export function StoryCosmeticPhone({
  image,
  alt,
  product,
  brand,
  score,
  verdict,
  band,
  rows,
}: {
  image: string;
  alt: string;
  product: string;
  brand: string;
  score: number;
  verdict: string;
  band: Band;
  rows: Array<{ name: string; role: string; band: Band; detail?: string }>;
}) {
  const { ref, value } = useCountUp(score, 900);
  const style = bandStyles[band];

  return (
    <FloatFrame band={band}>
      <div className="h-full overflow-hidden bg-background px-3 pb-3 pt-4 text-left">
        <div className="flex items-center gap-3">
          <div className="flex h-[70px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-[1.1rem] border border-border bg-card">
            <img src={image} alt={alt} loading="lazy" className="h-full w-full object-contain p-0.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold leading-tight text-primary">{product}</p>
            <p className="text-[9px] font-bold text-muted-foreground">{brand}</p>
          </div>
          <div className={cn("flex size-[64px] shrink-0 flex-col items-center justify-center rounded-full border-4 bg-background", style.ring)}>
            <span ref={ref} className={cn("text-xl font-extrabold leading-none tabular-nums", style.text)}>
              {value}
            </span>
            <span className="mt-0.5 text-[8px] font-bold text-primary">/100</span>
          </div>
        </div>
        <p className={cn("mt-2 text-center text-sm font-extrabold", style.text)}>{verdict}</p>

        <h4 className="mt-2 text-[10px] font-extrabold text-primary">What's inside</h4>
        <div className="mt-1">
          {rows.map((row) => (
            <div key={row.name} className="border-b border-border py-[7px] last:border-0">
              <div className="grid grid-cols-[1fr_10px] items-center gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-extrabold leading-tight text-primary">{row.name}</p>
                  <p className={cn("mt-0.5 text-[8px] font-bold", bandStyles[row.band].text)}>{row.role}</p>
                </div>
                <span className={cn("size-2 rounded-full", bandStyles[row.band].dot)} aria-hidden />
              </div>
              {row.detail ? (
                <p className="mt-1 pr-3 text-[7px] font-medium leading-[1.5] text-muted-foreground">
                  {row.detail}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </FloatFrame>
  );
}
