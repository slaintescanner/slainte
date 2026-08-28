import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Header } from "@/components/nura/header";
import { WaitlistProvider } from "@/components/nura/waitlist-context";
import { listScans } from "@/services/products/products.functions";
import { ScanList } from "@/components/nura/scan-list";

const scansQuery = queryOptions({
  queryKey: ["scans"],
  queryFn: () => listScans(),
});

export const Route = createFileRoute("/_authenticated/history")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scansQuery),
  head: () => ({
    meta: [
      { title: "Your scan history | Nura" },
      { name: "description", content: "Every product you have scanned with Nura." },
      { property: "og:title", content: "Your scan history" },
      { property: "og:description", content: "Every product you have scanned with Nura." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: History,
  errorComponent: () => <p className="p-10 text-xl">Your history didn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-xl">Not found.</p>,
});

function History() {
  const { data: scans } = useSuspenseQuery(scansQuery);

  return (
    <WaitlistProvider>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-14 sm:px-8">
        <h1 className="text-center text-5xl font-bold tracking-tight sm:text-7xl">Your scans</h1>
        <p className="pt-6 text-center text-xl text-muted-foreground sm:text-2xl">
          {scans.length === 1 ? "1 product scanned" : `${scans.length} products scanned`}
        </p>
        <div className="pt-14">
          <ScanList scans={scans} removable />
        </div>
      </main>
    </WaitlistProvider>
  );
}
