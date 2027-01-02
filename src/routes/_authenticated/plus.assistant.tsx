import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MembersOnly } from "@/components/nura/members-only";
import { DAILY_LIMIT_NOTE } from "@/services/assistant/allowance";
import { asListShop, LIST_SHOP_IDS, LIST_SHOPS } from "@/services/assistant/listShape";
import { getMemberCopy } from "@/utils/member-copy.functions";
import { clearAssistantChat, getAssistantChat, sendAssistantMessage, type AssistantReply } from "@/utils/assistant.functions";

const TEXT = "AI Shopping Assistance";
const DESC = "Meal plans, workout-friendly shopping lists and product questions, built on your scans.";
const KEY = ["assistant-chat"] as const;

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

function AssistantPage() {
  return (
    <MembersOnly title={TEXT} lead={DESC}>
      {() => <Chat />}
    </MembersOnly>
  );
}

function Chat() {
  const client = useQueryClient();
  const load = useServerFn(getAssistantChat);
  const ask = useServerFn(sendAssistantMessage);
  const wipe = useServerFn(clearAssistantChat);
  const chat = useQuery({ queryKey: KEY, queryFn: () => load() });
  // The starter questions come from the server after the membership check.
  const loadCopy = useServerFn(getMemberCopy);
  const copy = useQuery({ queryKey: ["member-copy"], queryFn: () => loadCopy(), staleTime: Infinity });
  const prompts = copy.data?.assistantPrompts ?? [];
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const send = useMutation({
    mutationFn: (text: string) => ask({ data: { text } }),
    onMutate: (text) => {
      setWaiting(text);
      setDraft("");
      setProblem(null);
    },
    onSuccess: async ({ reply, limited }, text) => {
      if (!reply) {
        setDraft(text);
        setProblem(limited ? DAILY_LIMIT_NOTE : "Sláinte could not answer just now. Try again in a moment.");
      }
      await client.invalidateQueries({ queryKey: KEY });
    },
    onError: (_error, text) => {
      setDraft(text);
      setProblem("Sláinte could not answer just now. Try again in a moment.");
    },
    onSettled: () => setWaiting(null),
  });
  const clear = useMutation({
    mutationFn: (memory: boolean) => wipe({ data: { memory } }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
    onError: () => setProblem("The chat could not be cleared."),
  });

  const messages: AssistantReply[] = chat.data?.messages ?? [];
  const items = chat.data?.items ?? [];
  const count = messages.length + (waiting ? 1 : 0);
  useEffect(() => {
    if (count > 0) end.current?.scrollIntoView({ block: "nearest" });
  }, [count]);

  const submit = (text: string) => {
    const said = text.trim();
    if (said && !send.isPending) send.mutate(said);
  };

  return (
    <div className="rounded-[2rem] border border-border bg-card p-5 sm:p-8">
      {chat.isPending ? (
        <div className="space-y-3" aria-busy>
          <div className="ml-auto h-10 w-2/3 rounded-3xl bg-muted" />
          <div className="h-20 w-5/6 rounded-3xl bg-muted" />
        </div>
      ) : chat.isError ? (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Your chat could not be loaded.</p>
          <button type="button" onClick={() => void chat.refetch()} className="mt-3 rounded-full border border-border px-4 py-2 text-sm font-bold text-primary">
            Try again
          </button>
        </div>
      ) : count === 0 ? (
        <div>
          <p className="text-center text-sm text-muted-foreground">
            Ask about a scan, your goals or your weekly shop. Sláinte remembers what you tell it.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => submit(p)}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm font-bold text-primary hover:bg-secondary"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1" aria-live="polite">
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] whitespace-pre-wrap rounded-3xl bg-secondary px-4 py-3 text-sm font-semibold text-primary"
                    : "max-w-[85%] whitespace-pre-wrap rounded-3xl border border-border bg-background px-4 py-3 text-sm text-foreground"
                }
              >
                {m.text}
                {m.list ? (
                  <p className="mt-3 text-sm font-bold text-primary">
                    Saved to your {m.list.shopName} list. Open {m.list.shopName} in the Sláinte phone app to shop from it.
                  </p>
                ) : null}
              </div>
            </div>
          ))}
          {waiting ? (
            <>
              <div className="flex justify-end">
                <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl bg-secondary px-4 py-3 text-sm font-semibold text-primary">{waiting}</div>
              </div>
              <p className="text-sm text-muted-foreground">Sláinte is thinking…</p>
            </>
          ) : null}
          <div ref={end} />
        </div>
      )}

      {LIST_SHOP_IDS.map((shop) => {
        const mine = items.filter((i) => asListShop(i.shop) === shop);
        if (mine.length === 0) return null;
        // Items arrive in aisle order, so each new aisle name starts a group.
        const aisles = [...new Set(mine.map((i) => i.section ?? "Other"))];
        return (
          <div key={shop} className="mt-6 rounded-3xl border border-border bg-background p-4">
            <h2 className="text-sm font-extrabold text-primary">Your {LIST_SHOPS[shop].name} list</h2>
            {aisles.map((aisle) => (
              <div key={aisle}>
                {aisles.length > 1 ? <h3 className="mt-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">{aisle}</h3> : null}
                <ul className="mt-1 divide-y divide-border">
                  {mine
                    .filter((i) => (i.section ?? "Other") === aisle)
                    .map((i) => (
                      <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-sm">
                        <a href={i.url} target="_blank" rel="noreferrer" className="min-w-0 truncate font-semibold text-foreground underline-offset-2 hover:underline">
                          {[i.brand, i.name].filter(Boolean).join(" ")}
                          {i.amount ? <span className="font-normal text-muted-foreground">, {i.amount}</span> : null}
                        </a>
                        <span className="shrink-0 font-extrabold tabular-nums text-primary">{i.score ?? ""}</span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        );
      })}

      {problem ? <p className="mt-4 text-center text-sm text-destructive">{problem}</p> : null}

      <form
        className="mt-6 flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={2000}
          placeholder="Ask about food, plans or products…"
          aria-label="Message the assistant"
          className="h-12 min-w-0 flex-1 rounded-full border border-border bg-background px-5 text-sm text-primary placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={!draft.trim() || send.isPending}
          aria-label="Send"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"
        >
          <Send className="h-4 w-4" aria-hidden />
        </button>
      </form>

      {messages.length > 0 ? (
        <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm">
          <button type="button" onClick={() => clear.mutate(false)} className="font-bold text-muted-foreground hover:text-primary">
            Clear chat
          </button>
          <button type="button" onClick={() => clear.mutate(true)} className="font-bold text-muted-foreground hover:text-primary">
            Clear chat and memory
          </button>
        </div>
      ) : null}
    </div>
  );
}
