import { Suspense } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ScanLine, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/nura/header";
import { listScans } from "@/services/products/products.functions";
import { ScanList } from "@/components/nura/scan-list";
import { useMembership } from "@/hooks/use-membership";

const scansQuery = queryOptions({
  queryKey: ["scans"],
  queryFn: () => listScans(),
});

export const Route = createFileRoute("/_authenticated/dashboard")({
  // Start fetching scans but don't hold the page for them: the dashboard shows
  // straight after sign-in and the recent scans fill in when they arrive.
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(scansQuery);
  },
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Your Sláinte dashboard" },
      { name: "description", content: "Scan a product and see your recent Sláinte scans." },
      { property: "og:title", content: "Your Sláinte dashboard" },
      { property: "og:description", content: "Scan a product and see your recent Sláinte scans." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
  errorComponent: () => <p className="p-10 text-base">Your dashboard didn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-base">Not found.</p>,
});

function Dashboard() {
  const { isMember, loading: membershipLoading } = useMembership();

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-14 sm:px-8">
        <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Know what's inside
        </h1>
        <p className="pt-4 text-center text-base text-muted-foreground sm:text-lg">
          Point your phone at a barcode and Sláinte does the rest.
        </p>

        <div className="flex flex-col items-center gap-4 pt-8">
          <Button asChild className="h-12 rounded-full px-8 text-base font-bold">
            <Link to="/scan">
              <ScanLine className="mr-2 h-5 w-5" aria-hidden />
              Scan a product
            </Link>
          </Button>
          {membershipLoading ? null : isMember ? (
            <Link
              to="/plus"
              className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-4 py-1.5 text-sm font-bold text-accent-foreground hover:bg-accent/25"
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              Open Sláinte+
            </Link>
          ) : (
            <Link
              to="/premium"
              className="text-sm font-bold text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary"
            >
              Become a Sláinte+ member
            </Link>
          )}
        </div>

        <section className="pt-16">
          <Suspense fallback={<RecentScansLoading />}>
            <RecentScans />
          </Suspense>
        </section>
      </main>
    </>
  );
}

function RecentScans() {
  const { data: scans } = useSuspenseQuery(scansQuery);
  const recent = scans.slice(0, 6);
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold sm:text-xl">Recent scans</h2>
        {scans.length > recent.length && (
          <Link to="/history" className="text-sm font-bold underline underline-offset-4">
            See all
          </Link>
        )}
      </div>
      <div className="pt-6">
        <ScanList scans={recent} removable />
      </div>
    </>
  );
}

function RecentScansLoading() {
  return (
    <div aria-busy="true" aria-label="Loading your recent scans">
      <h2 className="text-lg font-bold sm:text-xl">Recent scans</h2>
      <ul className="space-y-3 pt-6">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
            <Skeleton className="h-14 w-14 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
