import { type Href, router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  type FlatList as FlatListType,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AgentDrawer, type DrawerLink } from "@/components/agent/AgentDrawer";
import { AgentCards } from "@/components/agent/Cards";
import { useTabBarClearance } from "@/components/AppTabBar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { useAccount } from "@/lib/account";
import { accountGate } from "@/lib/account-gate";
import { AiOff } from "@/components/AiOff";
import { consentFor, forgetConsent, switchedOff, useConsent } from "@/lib/ai-consent";
import { CONSENT_UNKNOWN } from "@/lib/ai-consent-rule";
import {
  ApiError,
  clearAssistantChat,
  createConversation,
  deleteConversation,
  getAssistantChat,
  type GetAssistantChatOutput,
  getConversation,
  listConversations,
  sendAssistantMessage,
  sendConversationMessage,
  updateConversation,
} from "@/lib/api.gen";
import { takeChatChanged } from "@/lib/chat-news";
import { chatDays, type ChatRow, chatRows } from "@/lib/chat-days";
import { type ChatEntry, withChat, withoutChat } from "@/lib/conversations";
import { readable } from "@/lib/layout";
import { PUBLIC_CORE_RELEASE } from "@/lib/release";
import { refreshShoppingList } from "@/lib/shopping-list";
import { shopById } from "@/lib/shops";
import { stepsForAgent } from "@/lib/step-days";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useWalkOpen } from "@/lib/walk-open";

type Message = GetAssistantChatOutput["messages"][number];

// What the Agent can do, one tap each.
const SHORTCUTS = [
  "What's for dinner?",
  "Plan my workout",
  "My weekly shop",
  "Which of my scans should I swap first?",
];

// The menu's way to the tools the app already has, under the names their own screens use.
const TOOLS: DrawerLink[] = [
  { id: "shops", label: "My Shops", href: "/shops", tab: true, glyph: ["cart", { android: "shopping_cart" }] },
  { id: "lists", label: "Shopping lists", href: "/plus/lists", glyph: ["checklist", { android: "checklist" }] },
  { id: "recipes", label: "Recipes", href: "/plus/recipes", glyph: ["book", { android: "menu_book" }] },
  { id: "macros", label: "Protein calculator", href: "/plus/macros", glyph: ["chart.pie", { android: "pie_chart" }] },
  { id: "calendar", label: "Training calendar", href: "/plus/calendar", glyph: ["calendar", { android: "calendar_month" }] },
];
const WALKING: DrawerLink = { id: "walk", label: "Walking", href: "/walk" as Href, glyph: ["figure.walk", { android: "directions_walk" }] };
const SETTINGS: DrawerLink = { id: "settings", label: "Settings and AI processing", href: "/settings", glyph: ["gearshape", { android: "settings" }] };

function Bubble({ message, onAsk }: { message: Message; onAsk: (text: string) => void }) {
  const mine = message.role === "user";
  const shop = message.list ? shopById(message.list.shop) : undefined;
  return (
    <View className={`px-margin py-[6px] ${mine ? "items-end" : "items-start"}`}>
      <View
        className={`max-w-[88%] rounded-[20px] px-[16px] py-[12px] ${mine ? "bg-secondary" : "border border-border bg-card"}`}
      >
        <Text
          selectable
          className={`text-[16px] ${mine ? "font-semibold text-secondary-foreground" : "text-foreground"}`}
          style={{ lineHeight: 22 }}
        >
          {message.text}
        </Text>
        {message.list && shop ? (
          <Button
            className="mt-item rounded-full"
            accessibilityLabel={`Open ${message.list.shopName} with your list`}
            onPress={() =>
              router.push({ pathname: "/shop/[id]", params: { id: shop.id, list: "1" } })
            }
          >
            {`Open ${message.list.shopName}`}
          </Button>
        ) : null}
      </View>
      {/* Cards sit under the words they belong to, full width so their controls have room. */}
      {message.blocks?.length ? (
        <View className="w-full">
          <AgentCards blocks={message.blocks} onAsk={onAsk} />
        </View>
      ) : null}
    </View>
  );
}

// The Sláinte agent: a saved chat that remembers the member and builds shopping lists. Sláinte+ only;
// the server checks membership again before every reply.
export default function AgentScreen() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const c = useThemeColors();
  const { loading, userId, membership, membershipLoading, membershipFailed, refresh } = useAccount();
  const member = membership?.isMember === true;
  // The menu and saved chats are for every member (owner, 2 Jan 2027).
  const owner = member;
  const { open: walkOpen } = useWalkOpen();
  const [menu, setMenu] = useState(false);
  // Replies asked for by one account are dropped once another is signed in.
  const gate = useRef(accountGate()).current;
  // The same for the chat on screen: a reply to one chat is not shown in another. It is still saved, and is there when that chat is opened again.
  const view = useRef(accountGate()).current;
  const toast = useToast();
  // The saved conversation on screen; null is the original chat, which is where the screen opens.
  const [thread, setThread] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatEntry[]>([]);
  const [chatsFailed, setChatsFailed] = useState(false);
  const [starting, setStarting] = useState(false);
  const current = thread === null ? null : (chats.find((x) => x.id === thread) ?? null);
  // The chat follows new messages to the bottom, except while an earlier day is being read.
  const stick = useRef(true);
  const jump = useRef<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { on: aiOn } = useConsent("agent");
  // Today's messages are used up, so trying again would not help.
  const [limited, setLimited] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [typing, setTyping] = useState(false);
  // The chat opens on today; earlier days wait behind one tap.
  const [showEarlier, setShowEarlier] = useState(false);
  const { rows, earlier } = useMemo(() => chatRows(messages, new Date(), showEarlier), [messages, showEarlier]);
  const days = useMemo(() => chatDays(messages, new Date()), [messages]);
  const links = useMemo(
    () => [...TOOLS, ...(walkOpen && !PUBLIC_CORE_RELEASE ? [WALKING] : []), SETTINGS],
    [walkOpen],
  );
  const list = useRef<FlatListType<ChatRow<Message>>>(null);

  // A different person on this phone starts from nothing: no messages, draft or open menu carry over.
  useEffect(() => {
    gate.reset();
    view.reset();
    stick.current = true;
    jump.current = null;
    setThread(null);
    setChats([]);
    setChatsFailed(false);
    setStarting(false);
    setMessages([]);
    setDraft("");
    setProblem(null);
    setLimited(false);
    setSending(false);
    setShowEarlier(false);
    setClearing(false);
    setMenu(false);
    setState("loading");
  }, [userId, gate, view]);

  const load = useCallback(() => {
    const ticket = gate.ticket();
    const seen = view.ticket();
    const live = () => gate.live(ticket) && view.live(seen);
    setState("loading");
    if (thread === null) {
      getAssistantChat()
        .then((r) => {
          if (!live()) return;
          setMessages(r.messages);
          setState("ready");
        })
        .catch(() => {
          if (live()) setState("failed");
        });
      return;
    }
    getConversation({ id: thread })
      .then((r) => {
        if (gate.live(ticket)) setChats((list) => withChat(list, r.conversation));
        if (!live()) return;
        setMessages(r.messages);
        setState("ready");
      })
      .catch((error: unknown) => {
        if (!live()) return;
        // Deleted from another phone: back to the original chat, which is always there.
        if (error instanceof ApiError && error.status === 404) {
          setChats((list) => withoutChat(list, thread));
          setThread(null);
          return;
        }
        setState("failed");
      });
  }, [gate, view, thread]);

  useEffect(() => {
    if (member) load();
  }, [member, load, userId]);

  const loadChats = useCallback(() => {
    const ticket = gate.ticket();
    setChatsFailed(false);
    listConversations()
      .then((r) => {
        if (gate.live(ticket)) setChats(r.conversations);
      })
      .catch(() => {
        if (gate.live(ticket)) setChatsFailed(true);
      });
  }, [gate]);

  useEffect(() => {
    if (owner) loadChats();
  }, [owner, loadChats, userId]);

  // Moving to another chat: the one on screen is left as it is on the server, and nothing asked in it lands here.
  const openChat = useCallback(
    (id: string | null) => {
      if (id === thread) return;
      view.reset();
      stick.current = true;
      jump.current = null;
      setMessages([]);
      setProblem(null);
      setLimited(false);
      setSending(false);
      setShowEarlier(false);
      setState("loading");
      setThread(id);
    },
    [thread, view],
  );

  const newChat = () => {
    if (starting) return;
    const ticket = gate.ticket();
    setStarting(true);
    createConversation()
      .then((r) => {
        if (!gate.live(ticket)) return;
        setChats((list) => withChat(list, r.conversation));
        openChat(r.conversation.id);
      })
      .catch(() => {
        if (gate.live(ticket)) toast.show({ message: "A new chat could not be started" });
      })
      .finally(() => {
        if (gate.live(ticket)) setStarting(false);
      });
  };

  // Shown at once, then settled with the server; a change that did not save is put back.
  const change = (id: string, patch: { title?: string; pinned?: boolean; archived?: boolean }, failed: string) => {
    const before = chats.find((x) => x.id === id);
    if (!before) return;
    const ticket = gate.ticket();
    setChats((list) => withChat(list, { ...before, ...patch, ...(patch.archived ? { pinned: false } : {}) }));
    updateConversation({ id, ...patch, ...(patch.archived ? { pinned: false } : {}) })
      .then((r) => {
        if (gate.live(ticket)) setChats((list) => withChat(list, r.conversation));
      })
      .catch(() => {
        if (!gate.live(ticket)) return;
        setChats((list) => (list.some((x) => x.id === id) ? withChat(list, before) : list));
        toast.show({ message: failed });
      });
  };

  const removeChat = (id: string) => {
    const before = chats;
    const ticket = gate.ticket();
    setChats((list) => withoutChat(list, id));
    if (thread === id) openChat(null);
    deleteConversation({ id })
      .then(() => {
        if (gate.live(ticket)) toast.show({ message: "Chat deleted" });
      })
      .catch(() => {
        if (!gate.live(ticket)) return;
        setChats(before);
        toast.show({ message: "That chat could not be deleted" });
      });
  };

  useFocusEffect(
    useCallback(() => {
      refresh();
      // A list asked for from a recipe is a message in the original chat, sent while this screen was away.
      if (member && !sending && takeChatChanged() && thread === null) load();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refresh, member, thread, load]),
  );

  // The tab bar hides behind the keyboard, so the field only clears it while the keyboard is away.
  useEffect(() => {
    const up = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      () => setTyping(true),
    );
    const down = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => setTyping(false),
    );
    return () => {
      up.remove();
      down.remove();
    };
  }, []);

  const send = async (text: string) => {
    const said = text.trim();
    if (!said || sending) return;
    // Nothing is sent unless this person has turned Ask Sláinte on; what they typed stays in the box.
    try {
      if (!(await consentFor(userId, "agent"))) {
        setProblem(null);
        return;
      }
    } catch {
      setProblem(CONSENT_UNKNOWN);
      return;
    }
    const mine: Message = {
      id: `local-${Date.now()}`,
      role: "user",
      text: said,
      list: null,
      at: new Date().toISOString(),
    };
    const ticket = gate.ticket();
    const seen = view.ticket();
    const live = () => gate.live(ticket) && view.live(seen);
    stick.current = true;
    setMessages((m) => [...m, mine]);
    setDraft("");
    setProblem(null);
    setLimited(false);
    setSending(true);
    try {
      // This week's steps go along, when the step counter is on, so the answer uses the real count.
      const steps = await stepsForAgent();
      // `cards` tells the agent this build shows recipe cards, so a recipe comes as one that can be kept.
      const body = steps ? { text: said, steps, cards: true } : { text: said, cards: true };
      let reply: Message;
      if (thread === null) reply = (await sendAssistantMessage(body)).reply;
      else {
        const sent = await sendConversationMessage({ id: thread, ...body });
        reply = sent.reply;
        // The chat takes its name from its first question and moves up the list, whichever chat is on screen by now.
        if (gate.live(ticket)) setChats((list) => withChat(list, sent.conversation));
      }
      if (gate.live(ticket) && reply.list) refreshShoppingList();
      if (!live()) return;
      setMessages((m) => [...m, reply]);
    } catch (error) {
      if (!live()) return;
      const used = error instanceof ApiError && error.status === 429;
      const shelved = error instanceof ApiError && error.status === 409;
      // Off on the account after all, so nothing was sent on: ask afresh, and the way to the switch shows.
      const refused = switchedOff(error);
      if (refused) forgetConsent();
      setLimited(used);
      // The message was not kept: hand it back so nothing typed is lost.
      setMessages((m) => m.filter((x) => x.id !== mine.id));
      setDraft(said);
      setProblem(
        used
          ? "That’s your 30 messages for today. You can ask again tomorrow."
          : refused
            ? null
            : shelved
              ? "This chat is archived. Move it back to your chats to carry on."
              : "Sláinte could not answer just now.",
      );
      if (shelved) loadChats();
    } finally {
      if (live()) setSending(false);
    }
  };

  // Clears the original chat only; saved chats are deleted one at a time from the menu.
  const clear = (memory: boolean) => {
    if (thread !== null) return;
    setClearing(false);
    const before = messages;
    const ticket = gate.ticket();
    const seen = view.ticket();
    stick.current = true;
    setMessages([]);
    setShowEarlier(false);
    clearAssistantChat({ memory }).catch(() => {
      if (!gate.live(ticket) || !view.live(seen)) return;
      setMessages(before);
      setProblem("The chat could not be cleared.");
    });
  };

  const toJump = () => {
    const index = jump.current ? rows.findIndex((r) => r.id === jump.current) : -1;
    jump.current = null;
    if (index >= 0) list.current?.scrollToIndex({ index, animated: false, viewPosition: 0 });
  };

  // An earlier day picked in the menu is waiting for its rows to be on screen.
  useEffect(() => {
    if (!jump.current) return;
    const frame = requestAnimationFrame(toJump);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  const openMenu = () => {
    Keyboard.dismiss();
    setMenu(true);
  };

  const toToday = () => {
    stick.current = true;
    setShowEarlier(false);
    requestAnimationFrame(() => list.current?.scrollToEnd({ animated: false }));
  };

  const toDay = (key: string) => {
    stick.current = false;
    jump.current = `day-${key}`;
    if (showEarlier) toJump();
    else setShowEarlier(true);
  };

  const go = (link: DrawerLink) => {
    if (link.tab) router.navigate(link.href);
    else router.push(link.href);
  };

  const top = owner ? (
    <View className="px-margin pb-item" style={{ paddingTop: insets.top + 12 }}>
      <View className="min-h-[44px] flex-row items-center">
        <Pressable
          testID="agent-menu"
          accessibilityRole="button"
          accessibilityLabel="Open menu"
          accessibilityState={{ expanded: menu }}
          onPress={openMenu}
          className="h-[44px] w-[44px] justify-center gap-[6px] active:opacity-60"
        >
          <View className="h-[2px] w-[22px] rounded-full bg-primary" />
          <View className="h-[2px] w-[14px] rounded-full bg-primary" />
        </Pressable>
        <View className="flex-1 items-center">
          <Text accessibilityRole="header" className="text-center text-[20px] font-extrabold text-primary" style={{ letterSpacing: -0.3 }}>
            Ask Sláinte
          </Text>
          {/* Which saved chat is open; the original chat needs no label. */}
          {current ? (
            <Text testID="agent-chat-name" className="text-center text-[13px] text-muted-foreground" numberOfLines={1}>
              {current.title}
            </Text>
          ) : null}
        </View>
        <View className="w-[44px]" />
      </View>
    </View>
  ) : (
    <View className="px-margin pb-item" style={{ paddingTop: insets.top + 12 }}>
      <View className="min-h-[44px] flex-row items-center">
        <Text
          accessibilityRole="header"
          className="flex-1 text-[28px] font-extrabold text-primary"
          style={{ letterSpacing: -0.4 }}
        >
          Ask Sláinte
        </Text>
        {member && messages.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear the chat"
            onPress={() => setClearing((v) => !v)}
            className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
          >
            <Text className="text-[15px] font-bold text-primary">
              {clearing ? "Cancel" : "Clear"}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {clearing ? (
        <View className="flex-row gap-stack pt-stack">
          <Button variant="tinted" className="flex-1 rounded-full" onPress={() => clear(false)}>
            Clear chat
          </Button>
          <Button variant="tinted" className="flex-1 rounded-full" onPress={() => clear(true)}>
            Chat and memory
          </Button>
        </View>
      ) : null}
    </View>
  );

  if (!member) {
    const waiting = loading || membershipLoading;
    return (
      <View className="flex-1 bg-background" style={readable}>
        {top}
        <View className="mx-margin items-center gap-item rounded-card bg-card p-margin">
          {waiting ? (
            <>
              <View className="h-[16px] w-1/2 rounded-full bg-muted" />
              <View className="h-[12px] w-3/4 rounded-full bg-muted" />
            </>
          ) : membershipFailed ? (
            <>
              <Text className="text-center text-[17px] text-foreground">
                Your membership could not be checked.
              </Text>
              <Button variant="tinted" className="rounded-full" onPress={refresh}>
                Try again
              </Button>
            </>
          ) : (
            <>
              <Text className="text-center text-[17px] text-foreground" style={{ lineHeight: 23 }}>
                The agent is part of Sláinte+. It remembers your goals, reads your scans and builds
                your shopping list.
              </Text>
              <Button className="rounded-full" onPress={() => router.push("/plus")}>
                See Sláinte+
              </Button>
            </>
          )}
        </View>
      </View>
    );
  }

  const empty =
    state === "loading" ? (
      <View className="gap-item px-margin">
        <View className="h-[44px] w-2/3 self-end rounded-[20px] bg-muted" />
        <View className="h-[88px] w-5/6 rounded-[20px] bg-muted" />
      </View>
    ) : state === "failed" ? (
      <View className="items-center gap-item px-margin">
        <Text className="text-center text-[17px] text-foreground">
          Your chat could not be loaded.
        </Text>
        <Button variant="tinted" className="rounded-full" onPress={load}>
          Try again
        </Button>
      </View>
    ) : (
      <View className="gap-item px-margin">
        <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
          Ask about a scan, your goals or your weekly shop. Sláinte remembers what you tell it.
        </Text>
        {SHORTCUTS.map((s) => (
          <Pressable
            key={s}
            accessibilityRole="button"
            onPress={() => void send(s)}
            className="min-h-[48px] justify-center rounded-[18px] border border-border bg-card px-[16px] py-[12px] active:opacity-70"
          >
            <Text className="text-[16px] font-semibold text-primary" style={{ lineHeight: 21 }}>
              {s}
            </Text>
          </Pressable>
        ))}
      </View>
    );

  const header =
    state === "ready" && earlier > 0 ? (
      <View className="items-center px-margin pb-item">
        <Button
          testID="chat-earlier"
          variant="ghost"
          onPress={() => {
            stick.current = showEarlier;
            setShowEarlier((v) => !v);
          }}
        >
          {showEarlier ? "Hide earlier days" : "Show earlier days"}
        </Button>
      </View>
    ) : undefined;

  const footer = (
    <View>
      {sending ? (
        <View className="flex-row items-center gap-stack px-margin py-item">
          <ActivityIndicator color={c.primary} />
          <Text className="flex-1 text-[15px] text-muted-foreground">Sláinte is thinking</Text>
        </View>
      ) : null}
      {aiOn === false ? <AiOff purpose="agent" className="mx-margin my-stack rounded-[18px] bg-muted p-inset" /> : null}
      {problem ? (
        <View className="mx-margin my-stack gap-stack rounded-[18px] bg-muted p-inset">
          <Text className="text-[15px] text-foreground">{problem}</Text>
          {draft && !limited ? (
            <Button
              variant="tinted"
              className="self-start rounded-full"
              onPress={() => void send(draft)}
            >
              Try again
            </Button>
          ) : null}
        </View>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="bg-background"
    >
      <View style={[readable, { flex: 1 }]}>
        {top}
        <FlatList
          ref={list}
          data={rows}
          keyExtractor={(r) => r.id}
          renderItem={({ item }) =>
            item.kind === "day" ? (
              <Text accessibilityRole="header" className="px-margin pb-inline pt-item text-center text-[13px] font-semibold text-muted-foreground">
                {item.label}
              </Text>
            ) : (
              <Bubble message={item.message} onAsk={(text) => void send(text)} />
            )
          }
          ListHeaderComponent={header}
          ListEmptyComponent={empty}
          ListFooterComponent={footer}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onContentSizeChange={() => {
            if (stick.current) list.current?.scrollToEnd({ animated: true });
          }}
          onScrollToIndexFailed={({ index, averageItemLength }) => {
            list.current?.scrollToOffset({ offset: averageItemLength * index, animated: false });
            setTimeout(() => list.current?.scrollToIndex({ index, animated: false, viewPosition: 0 }), 120);
          }}
          contentContainerStyle={{ paddingBottom: 12 }}
          style={{ flex: 1 }}
        />
        {current?.archived ? (
          <View testID="agent-archived" className="flex-row items-center gap-stack border-t border-border bg-background px-margin py-stack">
            <Text className="flex-1 text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
              This chat is archived, so it is read only.
            </Text>
            <Button testID="agent-unarchive" variant="tinted" className="rounded-full" onPress={() => change(current.id, { archived: false }, "That chat could not be moved back")}>
              Move back
            </Button>
          </View>
        ) : null}
        <View
          className="flex-row items-end gap-stack border-t border-border bg-background px-margin pt-stack"
          style={{ paddingBottom: typing ? 8 : clearance + 4 }}
        >
          <Input
            className="max-h-[120px] flex-1 rounded-[22px]"
            value={draft}
            onChangeText={setDraft}
            placeholder="Ask Sláinte"
            accessibilityLabel="Message Sláinte"
            multiline
            editable={state === "ready" && !current?.archived}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            accessibilityState={{ disabled: !draft.trim() || sending }}
            disabled={!draft.trim() || sending || state !== "ready" || current?.archived === true}
            onPress={() => void send(draft)}
            className={`h-[44px] w-[44px] items-center justify-center rounded-full bg-primary active:opacity-80 ${draft.trim() && !sending ? "" : "opacity-40"}`}
          >
            <SymbolView
              {...symbolProps("arrow.up", { android: "arrow_upward" })}
              tintColor={c.primaryForeground}
              size={20}
            />
          </Pressable>
        </View>
      </View>
      {owner ? (
        <AgentDrawer
          open={menu}
          onClose={() => setMenu(false)}
          today={days.today}
          days={days.earlier}
          viewing={showEarlier}
          links={links}
          chats={chats}
          chatsFailed={chatsFailed}
          thread={thread}
          starting={starting}
          onNew={newChat}
          onOpen={openChat}
          onRename={(id, title) => change(id, { title }, "That name could not be saved")}
          onPin={(id, pinned) => change(id, { pinned }, pinned ? "That chat could not be pinned" : "That chat could not be unpinned")}
          onArchive={(id, archived) => change(id, { archived }, archived ? "That chat could not be archived" : "That chat could not be moved back")}
          onDelete={removeChat}
          onRetryChats={loadChats}
          onToday={toToday}
          onDay={toDay}
          onGo={go}
          onClear={clear}
        />
      ) : null}
    </KeyboardAvoidingView>
  );
}
