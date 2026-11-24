import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MembersOnly } from "@/components/nura/members-only";
import { SwapRow } from "@/components/nura/better-swaps";
import { getMySwaps } from "@/utils/swaps.functions";
import { bandFor } from "@/services/score/thresholds";
import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "@/components/nura/irish-badge";

const TEXT = "Better Swaps";
const DESC = "Better-scoring alternatives for the lowest-scoring products you've scanned.";

export const Route = createFileRoute("/_authenticated/plus/swaps")({
  head: () => ({
    meta: [
      { title: `${TEXT} | Sláinte+` },
      { name: "description", content: DESC },
      { property: "og:title", content: `${TEXT} | Sláinte+` },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SwapsPage,
});

function SwapsPage() {
  return (
    <MembersOnly title={TEXT} lead={DESC}>
      {() => <SwapsBody />}
    </MembersOnly>
  );
}

function SwapsBody() {
  const fetchSwaps = useServerFn(getMySwaps);
  const { data, isLoading, isError } = useQuery({ queryKey: ["my-swaps"], queryFn: () => fetchSwaps() });

  if (isLoading) return <p className="text-center text-sm text-muted-foreground">Finding better options…</p>;
  if (isError || !data) return <p className="text-center text-sm text-muted-foreground">Your swaps didn't load. Please refresh.</p>;
  if (data.length === 0)
    return (
      <p className="text-center text-base text-muted-foreground">
        Nothing to swap yet. <Link to="/scan" className="font-bold text-primary underline underline-offset-4">Scan a product</Link> and anything scoring under Excellent will show up here with a better option.
      </p>
    );

  return (
    <div className="space-y-5">
      {data.map(({ original, swap }) => (
        <section key={original.barcode} className="rounded-[2rem] border border-border bg-card p-6">
          <Link
            to="/product/$barcode"
            params={{ barcode: original.barcode }}
            className="flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">You scanned</p>
              <p className="truncate font-bold text-primary">{original.name}</p>
              {isIrishProduct(original) ? <IrishBadge className="mt-1.5" /> : null}
            </div>
            <span className={`text-2xl font-extrabold tabular-nums ${bandFor(original.score).text}`}>{original.score}</span>
          </Link>
          {swap ? (
            <ul className="mt-4">
              <SwapRow swap={swap} />
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No better match in our catalogue yet.</p>
          )}
        </section>
      ))}
    </div>
  );
}
