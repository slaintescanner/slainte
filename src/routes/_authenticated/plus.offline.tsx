import { createFileRoute } from "@tanstack/react-router";
import { WifiOff } from "lucide-react";
import { MembersOnly, ComingSoon } from "@/components/nura/members-only";

const TEXT = "Offline Scanning";
const DESC = "Scan products in the aisle even when your phone has no signal.";

export const Route = createFileRoute("/_authenticated/plus/offline")({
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
  component: OfflinePage,
});

const steps = [
  ["Download once", "Sláinte saves the most popular Irish products to your phone while you're on Wi-Fi."],
  ["Scan without signal", "Barcodes are matched and scored on your phone, with no connection needed."],
  ["Sync later", "Your scans are added to your history the next time you're online."],
];

function OfflinePage() {
  return (
    <MembersOnly title={TEXT} lead={DESC}>
      {() => (
        <div className="space-y-8">
          <div className="flex flex-col items-center gap-3 rounded-[2rem] border border-border bg-card p-6 text-center">
            <WifiOff className="h-8 w-8 text-muted-foreground" aria-hidden />
            <p className="text-lg font-extrabold text-primary">Not yet available on this device</p>
            <ComingSoon />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {steps.map(([title, body], i) => (
              <article key={title} className="rounded-[2rem] border border-border bg-card p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-sm font-extrabold text-accent-foreground">
                  {i + 1}
                </span>
                <h2 className="mt-4 text-lg font-extrabold text-primary">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </MembersOnly>
  );
}
