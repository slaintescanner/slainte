import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { ProductImage } from "@/components/nura/product-image";
import { getSwaps } from "@/utils/swaps.functions";
import type { Swap } from "@/services/recommend/engine";
import { bandFor } from "@/services/score/thresholds";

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
      <h2 className="text-xl font-extrabold text-primary">Better swaps</h2>
      {data.shelf ? (
        <p className="mt-1 text-sm text-muted-foreground">Compared with other {data.shelf.toLowerCase()}.</p>
      ) : null}
      <ul className="-mx-6 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 sm:-mx-8 sm:px-8">
        {data.swaps.map((swap) => (
          <SwapCard key={swap.barcode} swap={swap} />
        ))}
        {locked ? (
          <li className="flex w-64 shrink-0 snap-start flex-col items-center justify-center rounded-2xl border border-dashed border-accent-foreground/40 bg-background p-5 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
              <Lock className="h-4 w-4" aria-hidden />
            </span>
            <p className="mt-3 text-sm font-extrabold text-primary">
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
  return (
    <li className="w-64 shrink-0 snap-start">
      <Link
        to="/product/$barcode"
        params={{ barcode: swap.barcode }}
        className="flex h-full flex-col rounded-2xl border border-border bg-background p-4 transition-colors hover:border-accent-foreground/50"
      >
        <div className="flex items-start justify-between gap-3">
          <ProductImage src={swap.imageUrl ?? undefined} alt={swap.name} className="h-16 w-16 shrink-0 rounded-xl border border-border p-1" />
          <span className={`text-2xl font-extrabold tabular-nums ${bandFor(swap.score).text}`}>{swap.score}</span>
        </div>
        <p className="mt-3 line-clamp-2 font-bold text-primary">{swap.name}</p>
        {swap.brand ? <p className="truncate text-xs font-bold text-muted-foreground">{swap.brand}</p> : null}
        <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
          {swap.reasons.slice(0, 2).map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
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
          <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
            {swap.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
        <span className={`text-2xl font-extrabold tabular-nums ${bandFor(swap.score).text}`}>{swap.score}</span>
      </Link>
    </li>
  );
}
