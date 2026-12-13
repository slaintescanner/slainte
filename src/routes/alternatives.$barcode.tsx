import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getSwaps } from "@/utils/swaps.functions";
import { useSession } from "@/hooks/use-session";
import { ProductImage } from "@/components/nura/product-image";
import { IrishBadge } from "@/components/nura/irish-badge";
import { isIrishProduct } from "@/services/products/irish";
import { bandFor } from "@/services/score/thresholds";

export const Route = createFileRoute("/alternatives/$barcode")({
  head: () => ({ meta: [
    { title: "Better alternatives | Sláinte" },
    { name: "description", content: "Browse the better-scoring snacks suggested for your scanned product." },
    { property: "og:title", content: "Better alternatives | Sláinte" },
    { property: "og:description", content: "Browse your product’s better-scoring alternatives." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: AlternativesPage,
});

function AlternativesPage() {
  const { barcode } = Route.useParams();
  const { user } = useSession();
  const fetchSwaps = useServerFn(getSwaps);
  const { data, isPending, isError } = useQuery({
    queryKey: ["swaps", barcode, user?.id ?? "anon"],
    queryFn: () => fetchSwaps({ data: { barcode } }),
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
  return <main className="mx-auto max-w-4xl px-5 py-8 sm:px-8">
    <Link to="/product/$barcode" params={{ barcode }} className="text-sm font-bold text-primary underline underline-offset-4">Back to product</Link>
    <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-primary">Better alternatives</h1>
    <p className="mt-2 text-sm text-muted-foreground">Better-scoring choices. Check the protein comparison to find what suits you.</p>
    {isPending ? <p className="mt-8 text-muted-foreground">Finding your alternatives…</p> : null}
    {isError ? <p className="mt-8 text-muted-foreground">Your alternatives didn’t load. Please refresh.</p> : null}
    {data && data.swaps.length === 0 ? <p className="mt-8 text-muted-foreground">No better match in our catalogue yet.</p> : null}
    <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4">
      {data?.swaps.map((swap) => {
        const tier = bandFor(swap.score);
        return <li key={swap.barcode} className="min-w-0">
          <Link to="/product/$barcode" params={{ barcode: swap.barcode }} className="flex h-full flex-col items-center rounded-2xl p-2 text-center transition-colors hover:bg-card">
            <div className="flex h-28 w-full items-center justify-center">
              <ProductImage src={swap.imageUrl ?? undefined} alt={swap.name} className="h-28 w-28 rounded-xl" />
            </div>
            <p className="mt-3 text-xs font-semibold text-muted-foreground">{swap.brand}</p>
            <h2 className="mt-1 text-sm font-bold text-primary">{swap.name}</h2>
            {isIrishProduct(swap) ? <IrishBadge className="mt-2" /> : null}
            <p className={`mt-2 text-lg font-extrabold ${tier.text}`}>{swap.score}<span className="text-xs font-normal"> / 100 · {tier.band}</span></p>
            {swap.reasons.filter((reason) => reason.includes("versus")).map((reason) => <p key={reason} className="mt-2 text-xs text-muted-foreground">{reason}</p>)}
            {swap.cautions?.map((caution) => <p key={caution} className="mt-2 text-xs font-semibold text-risk-moderate">{caution}</p>)}
          </Link>
        </li>;
      })}
    </ul>
    {data && !data.isMember && data.total > data.swaps.length ? <p className="mt-8 text-sm text-muted-foreground"><Link to="/premium" className="font-bold text-primary underline">Join Sláinte+</Link> to see all {data.total} alternatives.</p> : null}
  </main>;
}