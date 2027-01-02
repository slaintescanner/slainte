import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { WifiOff } from "lucide-react";
import { MembersOnly, ComingSoon } from "@/components/nura/members-only";
import { getMemberCopy } from "@/utils/member-copy.functions";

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

function OfflinePage() {
  return (
    <MembersOnly title={TEXT} lead={DESC}>
      {() => <Guide />}
    </MembersOnly>
  );
}

/** The how-it-works steps come from the server after the membership check. */
function Guide() {
  const load = useServerFn(getMemberCopy);
  const copy = useQuery({ queryKey: ["member-copy"], queryFn: () => load(), staleTime: Infinity });
  const steps = copy.data?.offlineSteps ?? [];
  return (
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
  );
}
