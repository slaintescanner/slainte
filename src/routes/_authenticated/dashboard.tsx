import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/nura/header";
import { WaitlistProvider } from "@/components/nura/waitlist-context";
import { listScans } from "@/services/products/products.functions";
import { ScanList } from "@/components/nura/scan-list";

const scansQuery = queryOptions({
  queryKey: ["scans"],
  queryFn: () => listScans(),
});

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context }) => context.queryClient.ensureQueryData(scansQuery),
  head: () => ({
    meta: [
      { title: "Your Nura dashboard" },
      { name: "description", content: "Scan a product and see your recent Nura scans." },
      { property: "og:title", content: "Your Nura dashboard" },
      { property: "og:description", content: "Scan a product and see your recent Nura scans." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
  errorComponent: () => <p className="p-10 text-xl">Your dashboard didn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-xl">Not found.</p>,
});

function Dashboard() {
  const { data: scans } = useSuspenseQuery(scansQuery);
  const recent = scans.slice(0, 6);

  return (
    <WaitlistProvider>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-14 sm:px-8">
        <h1 className="text-center text-5xl font-bold tracking-tight sm:text-7xl">
          Know what's inside
        </h1>
        <p className="pt-6 text-center text-xl text-muted-foreground sm:text-2xl">
          Point your phone at a barcode and Nura does the rest.
        </p>

        <div className="flex justify-center pt-12">
          <Button asChild className="h-20 rounded-full px-14 text-2xl font-bold">
            <Link to="/scan">
              <ScanLine className="mr-3 h-7 w-7" aria-hidden />
              Scan a product
            </Link>
          </Button>
        </div>

        <section className="pt-20">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold sm:text-4xl">Recent scans</h2>
            {scans.length > recent.length && (
              <Link to="/history" className="text-xl font-bold underline underline-offset-8">
                See all
              </Link>
            )}
          </div>
          <div className="pt-8">
            <ScanList scans={recent} />
          </div>
        </section>
      </main>
    </WaitlistProvider>
  );
}
