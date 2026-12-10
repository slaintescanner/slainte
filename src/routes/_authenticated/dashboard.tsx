import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ScanLine, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/nura/header";
import { listScans } from "@/services/products/products.functions";
import { ScanList } from "@/components/nura/scan-list";
import { filterScansByQuery } from "@/services/products/scanSearch";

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
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searching) inputRef.current?.focus();
  }, [searching]);

  // Searching covers the whole history, not just the six shown by default.
  const matches = useMemo(
    () => (searching && query.trim() ? filterScansByQuery(scans, query) : null),
    [searching, query, scans],
  );

  function closeSearch() {
    setSearching(false);
    setQuery("");
  }

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold sm:text-xl">Recent scans</h2>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Search your scans"
            aria-expanded={searching}
            title="Search your scans"
            onClick={() => (searching ? closeSearch() : setSearching(true))}
            className="size-9 text-muted-foreground hover:text-foreground [&_svg]:size-4"
          >
            {searching ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
          </Button>
          {scans.length > recent.length && (
            <Link to="/history" className="px-1 text-sm font-bold underline underline-offset-4">
              See all
            </Link>
          )}
        </div>
      </div>

      {searching && (
        <div className="pt-4">
          <label className="sr-only" htmlFor="scan-search">
            Search your scans
          </label>
          <Input
            id="scan-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeSearch();
            }}
            placeholder="Search your scans"
            className="h-11 rounded-full bg-card px-4 text-base"
          />
        </div>
      )}

      <div className="pt-6">
        {matches === null ? (
          <ScanList scans={recent} removable />
        ) : matches.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-base text-muted-foreground">
            No scans match "{query.trim()}".
          </p>
        ) : (
          <>
            <p className="pb-4 text-sm text-muted-foreground">
              {matches.length === 1 ? "1 match" : `${matches.length} matches`} in your scans
            </p>
            <ScanList scans={matches} removable />
          </>
        )}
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
