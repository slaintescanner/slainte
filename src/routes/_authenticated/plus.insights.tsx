import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MembersOnly } from "@/components/nura/members-only";
import { getScanInsights } from "@/utils/insights.functions";
import { bandFor } from "@/services/score/thresholds";
import { isIrishProduct } from "@/services/products/irish";
import { IrishBadge } from "@/components/nura/irish-badge";

const TEXT = "Deeper Insights";
const DESC = "What your own Sláinte scan history says about the products you buy.";

export const Route = createFileRoute("/_authenticated/plus/insights")({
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
  component: InsightsPage,
});

const bandTone: Record<string, string> = {
  Excellent: "bg-risk-free",
  Good: "bg-risk-low",
  Poor: "bg-risk-moderate",
  Bad: "bg-risk-high",
};

function InsightsPage() {
  return (
    <MembersOnly title={TEXT} lead={DESC}>
      {() => <InsightsBody />}
    </MembersOnly>
  );
}

function InsightsBody() {
  const fetchInsights = useServerFn(getScanInsights);
  const { data, isLoading, isError } = useQuery({ queryKey: ["scan-insights"], queryFn: () => fetchInsights() });

  if (isLoading) return <p className="text-center text-sm text-muted-foreground">Crunching your scans…</p>;
  if (isError || !data) return <p className="text-center text-sm text-muted-foreground">Your insights didn't load. Please refresh.</p>;
  if (data.total === 0)
    return (
      <p className="text-center text-base text-muted-foreground">
        No scans yet. <Link to="/scan" className="font-bold text-primary underline underline-offset-4">Scan a product</Link> and your insights will build up here.
      </p>
    );

  const maxBand = Math.max(1, ...data.bands.map((b) => b.count));
  const avgTone = data.average === null ? "text-muted-foreground" : bandFor(data.average).text;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Stat label="Products scanned" value={data.total} />
        <Stat label="With a score" value={data.scored} />
        <Stat label="Average score" value={data.average ?? "–"} tone={avgTone} />
      </div>

      <section className="rounded-[2rem] border border-border bg-card p-6 sm:p-8">
        <h2 className="text-xl font-extrabold text-primary">Your scans by band</h2>
        <div className="mt-6 space-y-4">
          {data.bands.map((b) => (
            <div key={b.band} className="flex items-center gap-4">
              <span className="w-24 text-sm font-bold text-primary">{b.band}</span>
              <div className="h-4 flex-1 overflow-hidden rounded-full bg-background">
                <div className={`h-full ${bandTone[b.band]}`} style={{ width: `${(b.count / maxBand) * 100}%` }} />
              </div>
              <span className="w-8 text-right text-sm font-bold tabular-nums text-muted-foreground">{b.count}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <section className="rounded-[2rem] border border-border bg-card p-6">
          <h2 className="text-lg font-extrabold text-primary">Most-scanned shelves</h2>
          {data.categories.length ? (
            <ul className="mt-4 space-y-2 text-sm">
              {data.categories.map((c) => (
                <li key={c.category} className="flex justify-between gap-3 capitalize text-muted-foreground">
                  <span className="min-w-0 truncate">{c.category}</span>
                  <span className="font-bold tabular-nums text-primary">{c.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Not enough product types yet.</p>
          )}
        </section>
        <section className="min-w-0 rounded-[2rem] border border-border bg-card p-6">
          <h2 className="text-lg font-extrabold text-primary">Lowest scores</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {data.lowest.map((p) => (
              <li key={p.barcode}>
                <Link
                  to="/product/$barcode"
                  params={{ barcode: p.barcode }}
                  className="flex justify-between gap-3 text-muted-foreground hover:text-primary"
                >
                  <span className="min-w-0">
                    <span className="block truncate">{p.name}</span>
                    {isIrishProduct(p) ? <IrishBadge className="mt-1" /> : null}
                  </span>
                  <span className={`shrink-0 font-bold tabular-nums ${bandFor(p.score).text}`}>{p.score}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "text-primary" }: { label: string; value: number | string; tone?: string }) {
  return (
    <div className="rounded-[2rem] border border-border bg-card p-6 text-center">
      <p className={`text-4xl font-extrabold tabular-nums ${tone}`}>{value}</p>
      <p className="mt-1 text-sm font-bold text-muted-foreground">{label}</p>
    </div>
  );
}
