import { createFileRoute } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { MembersOnly, ComingSoon } from "@/components/nura/members-only";

const TEXT = "AI Shopping Assistance";
const DESC = "Meal plans, workout-friendly shopping lists and product questions, built on your scans.";

export const Route = createFileRoute("/_authenticated/plus/assistant")({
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
  component: AssistantPage,
});

const prompts = [
  "Plan a week of high-protein lunches",
  "Swap my lowest-scoring snacks for better ones",
  "Build a shopping list for a 5-day workout week",
];

function AssistantPage() {
  return (
    <MembersOnly title={TEXT} lead={DESC}>
      {() => (
        <div className="rounded-[2rem] border border-border bg-card p-6 sm:p-8">
          <div className="flex justify-center">
            <ComingSoon />
          </div>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            The assistant is in the Sláinte phone app for now. It isn't answering on the website yet.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {prompts.map((p) => (
              <span key={p} className="rounded-full border border-border bg-background px-4 py-2 text-sm font-bold text-muted-foreground">
                {p}
              </span>
            ))}
          </div>
          <form className="mt-8 flex gap-3" onSubmit={(e) => e.preventDefault()}>
            <input
              disabled
              placeholder="Ask about food, plans or products…"
              aria-label="Message the assistant"
              className="h-12 flex-1 rounded-full border border-border bg-background px-5 text-sm text-primary placeholder:text-muted-foreground disabled:opacity-60"
            />
            <button
              type="submit"
              disabled
              aria-label="Send"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </div>
      )}
    </MembersOnly>
  );
}
