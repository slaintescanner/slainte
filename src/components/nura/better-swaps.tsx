import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/nura/product-image";
import { getSwaps } from "@/utils/swaps.functions";
import type { Swap } from "@/services/recommend/swaps.server";
import { bandFor } from "@/services/score/thresholds";

/** Better-scoring comparable products. One for everyone, all for members. */
export function BetterSwaps({ barcode }: { barcode: string }) {
  const fetchSwaps = useServerFn(getSwaps);
  const { data } = useQuery({
    queryKey: ["swaps", barcode],
    queryFn: () => fetchSwaps({ data: { barcode } }),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });

  if (!data || data.status === "no_shelf" || data.originalScore === null) return null;

  const weak = data.originalScore < 50;
  // Free view only appears where it matters most: Poor and Bad products.
  if (!data.isMember && !weak) return null;
  if (data.status === "no_match") {
    return weak || data.isMember ? (
      <section className="rounded-[2rem] border border-border bg-card p-6 text-center">
        <h2 className="text-lg font-extrabold text-primary">Better swaps</h2>
        <p className="mt-2 text-sm text-muted-foreground">No better match in our catalogue yet.</p>
      </section>
    ) : null;
  }

  const more = data.total - data.swaps.length;

  return (
    <section className="rounded-[2rem] border border-border bg-card p-6 sm:p-8">
      <h2 className="text-xl font-extrabold text-primary">
        {data.swaps.length > 1 ? "Better swaps" : "A better swap"}
      </h2>
      {data.shelf ? (
        <p className="mt-1 text-sm text-muted-foreground">Compared with other {data.shelf.toLowerCase()}.</p>
      ) : null}
      <ul className="mt-5 space-y-4">
        {data.swaps.map((swap) => (
          <SwapRow key={swap.barcode} swap={swap} />
        ))}
      </ul>
      {!data.isMember && more > 0 ? (
        <Link
          to="/premium"
          className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-accent-foreground hover:underline"
        >
          See all {data.total} swaps with Sláinte+ <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      ) : null}
    </section>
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
