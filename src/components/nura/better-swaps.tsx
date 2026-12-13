import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { AppleMark } from "@/components/nura/logo";
import { ProductImage } from "@/components/nura/product-image";
import { getSwaps } from "@/utils/swaps.functions";
import type { Swap } from "@/services/recommend/engine";
import { bandFor } from "@/services/score/thresholds";
import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "@/components/nura/irish-badge";

/** Better-scoring comparable products: a scrollable row, then a paywall for free users. */
export function BetterSwaps({ barcode }: { barcode: string }) {
  const fetchSwaps = useServerFn(getSwaps);
  const { user } = useSession();
  const { data } = useQuery({
    queryKey: ["swaps", barcode, user?.id ?? "anon"],
    queryFn: () => fetchSwaps({ data: { barcode } }),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  if (!data || data.status === "no_shelf" || data.originalScore === null) return null;
  if (data.status === "no_match" || data.swaps.length === 0) {
    return data.isMember ? (
      <section className="rounded-[2rem] border border-border bg-card p-6 text-center">
        <h2 className="text-lg font-extrabold text-primary">Better swaps</h2>
        <p className="mt-2 text-sm text-muted-foreground">No better match in our catalogue yet.</p>
      </section>
    ) : null;
  }

  const locked = !data.isMember && data.total > data.swaps.length;

  return (
    <section className="rounded-[2rem] border border-border bg-card p-6 sm:p-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h2 className="text-xl font-extrabold text-primary">Better swaps</h2>
        <Link to="/alternatives/$barcode" params={{ barcode }} className="text-sm font-bold text-primary underline underline-offset-4">See more</Link>
      </div>
      {data.shelf ? (
        <p className="mt-1 text-sm text-muted-foreground">Compared with other {data.shelf.toLowerCase()}.</p>
      ) : null}
      <ul className="-mx-6 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 sm:-mx-8 sm:px-8">
        {data.swaps.map((swap) => (
          <SwapCard key={swap.barcode} swap={swap} />
        ))}
        {locked ? (
          <li className="flex w-[82%] max-w-80 shrink-0 snap-center flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-accent-foreground/40 bg-background p-5 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
              <Lock className="h-4 w-4" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-extrabold text-primary">
              See all {data.total} better options with Sláinte+
            </p>
            {user ? (
              <Button asChild className="mt-4 h-10 rounded-full px-5 text-sm font-bold">
                <Link to="/premium">Become a member</Link>
              </Button>
            ) : (
              <Button asChild className="mt-4 h-10 rounded-full px-5 text-sm font-bold">
                <Link to="/auth" search={{ redirect: "/premium" }}>Sign in to join</Link>
              </Button>
            )}
          </li>
        ) : null}
      </ul>
    </section>
  );
}

function SwapCard({ swap }: { swap: Swap }) {
  const tier = bandFor(swap.score);
  return (
    <li className="w-[82%] max-w-80 shrink-0 snap-center sm:w-72">
      <Link
        to="/product/$barcode"
        params={{ barcode: swap.barcode }}
        className="flex h-full flex-col items-center rounded-[2rem] border-2 border-accent bg-background p-6 text-center shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <div className="flex h-[112px] w-[112px] items-center justify-center overflow-hidden rounded-[1.6rem] border border-border bg-card p-2.5">
          <ProductImage src={swap.imageUrl ?? undefined} alt={swap.name} className="h-full w-full object-contain" />
        </div>
        <p className="mt-5 line-clamp-2 text-sm font-bold uppercase tracking-[0.14em] text-primary">{swap.name}</p>
        {swap.brand ? <p className="mt-1 truncate text-xs font-bold text-muted-foreground">{swap.brand}</p> : null}
        {isIrishProduct(swap) ? <IrishBadge className="mt-2" /> : null}
        <p className={`mt-4 text-6xl font-extrabold leading-none tabular-nums ${tier.text}`}>{swap.score}</p>
        <p className="mt-2 text-sm font-bold text-muted-foreground">/ 100</p>
        <p className={`mt-3 text-sm font-extrabold uppercase tracking-[0.16em] ${tier.text}`}>{tier.band}</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {swap.reasons.slice(0, 3).map((r) => (
            <li key={r} className="rounded-full bg-risk-free/12 px-3 py-1.5 text-xs font-bold text-risk-free">
              {r}
            </li>
          ))}
        </ul>
        {swap.cautions?.length ? (
          <ul className="mt-2 flex flex-wrap justify-center gap-2">
            {swap.cautions.map((caution) => (
              <li key={caution} className="rounded-full bg-risk-moderate/10 px-3 py-1.5 text-xs font-bold text-risk-moderate">
                {caution}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-5 flex items-center justify-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-extrabold text-primary">
          <AppleMark className="h-5 w-5 shrink-0" />
          Sláinte pick
        </p>
      </Link>
    </li>
  );
}

export function SwapRow({ swap }: { swap: Swap }) {
  return (
    <li>
      <Link
        to="/product/$barcode"
        params={{ barcode: swap.barcode }}
        className="flex items-start gap-4 rounded-2xl border border-border bg-background p-4 transition-colors hover:border-accent-foreground/50"
      >
        <ProductImage src={swap.imageUrl ?? undefined} alt={swap.name} className="h-16 w-16 shrink-0 rounded-xl border border-border p-1" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-primary">{swap.name}</p>
          {swap.brand ? <p className="truncate text-xs font-bold text-muted-foreground">{swap.brand}</p> : null}
          {isIrishProduct(swap) ? <IrishBadge className="mt-1.5" /> : null}
          <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
            {swap.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {swap.cautions?.length ? (
            <ul className="mt-2 space-y-0.5 text-xs font-semibold text-risk-moderate">
              {swap.cautions.map((caution) => <li key={caution}>{caution}</li>)}
            </ul>
          ) : null}
        </div>
        <span className={`text-2xl font-extrabold tabular-nums ${bandFor(swap.score).text}`}>{swap.score}</span>
      </Link>
    </li>
  );
}
