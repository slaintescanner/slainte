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
  errorComponent: () => <p className="p-10 text-base">Your dashboard didn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-base">Not found.</p>,
});

function Dashboard() {
  const { data: scans } = useSuspenseQuery(scansQuery);
  const recent = scans.slice(0, 6);

  return (
    <WaitlistProvider>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-14 sm:px-8">
        <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Know what's inside
        </h1>
        <p className="pt-4 text-center text-base text-muted-foreground sm:text-lg">
          Point your phone at a barcode and Nura does the rest.
        </p>

        <div className="flex justify-center pt-8">
          <Button asChild className="h-12 rounded-full px-8 text-base font-bold">
            <Link to="/scan">
              <ScanLine className="mr-2 h-5 w-5" aria-hidden />
              Scan a product
            </Link>
          </Button>
        </div>

        <section className="pt-16">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold sm:text-xl">Recent scans</h2>
            {scans.length > recent.length && (
              <Link to="/history" className="text-sm font-bold underline underline-offset-4">
                See all
              </Link>
            )}
          </div>
          <div className="pt-6">
            <ScanList scans={recent} />
          </div>
        </section>
      </main>
    </WaitlistProvider>
  );
}
