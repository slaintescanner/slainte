import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/nura/header";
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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Your scan history | Sláinte" },
      { name: "description", content: "Every product you have scanned with Sláinte." },
      { property: "og:title", content: "Your scan history" },
      { property: "og:description", content: "Every product you have scanned with Sláinte." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: History,
  errorComponent: () => <p className="p-10 text-base">Your history didn't load. Please refresh.</p>,
  notFoundComponent: () => <p className="p-10 text-base">Not found.</p>,
});

function History() {
  const { data: scans } = useSuspenseQuery(scansQuery);

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-5 pb-24 pt-14 sm:px-8">
        <div className="grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
          <Button asChild variant="ghost" size="icon" className="size-11 text-primary [&_svg]:size-6">
            <Link to="/dashboard" aria-label="Back to dashboard" title="Back to dashboard">
              <ArrowLeft aria-hidden="true" />
            </Link>
          </Button>
          <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">Your scans</h1>
        </div>
        <p className="pt-4 text-center text-base text-muted-foreground sm:text-lg">
          {scans.length === 1 ? "1 product scanned" : `${scans.length} products scanned`}
        </p>
        <div className="pt-10">
          <ScanList scans={scans} removable />
        </div>
      </main>
    </>
  );
}
