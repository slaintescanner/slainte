import { router, useFocusEffect } from "expo-router";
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

import { AgentCards } from "@/components/agent/Cards";
import { useTabBarClearance } from "@/components/AppTabBar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAccount } from "@/lib/account";
import { switchedOff } from "@/lib/ai-consent";
import { CONSENT_COPY } from "@/lib/ai-consent-rule";
import {
  ApiError,
  clearAssistantChat,
  getAssistantChat,
  type GetAssistantChatOutput,
  sendAssistantMessage,
} from "@/lib/api.gen";
import { type ChatRow, chatRows } from "@/lib/chat-days";
import { readable } from "@/lib/layout";
import { refreshShoppingList } from "@/lib/shopping-list";
import { shopById } from "@/lib/shops";
import { stepsForAgent } from "@/lib/step-days";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Message = GetAssistantChatOutput["messages"][number];

// Agent 2.0, on the owner's account first: what it can now do, one tap each.
const SHORTCUTS = [
  "What's for dinner?",
  "Plan my workout",
  "My weekly shop",
  "Which of my scans should I swap first?",
];

const STARTERS = [
  "Make me a SuperValu shopping list for five high protein lunches",
  "Which of my scans should I swap first?",
  "How much protein should I eat a day?",
];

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
  const { loading, membership, membershipLoading, membershipFailed, refresh } = useAccount();
  const member = membership?.isMember === true;
  const [messages, setMessages] = useState<Message[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  // Today's messages are used up, so trying again would not help.
  const [limited, setLimited] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [typing, setTyping] = useState(false);
  // The chat opens on today; earlier days wait behind one tap.
  const [showEarlier, setShowEarlier] = useState(false);
  const { rows, earlier } = useMemo(() => chatRows(messages, new Date(), showEarlier), [messages, showEarlier]);
  const list = useRef<FlatListType<ChatRow<Message>>>(null);

  const load = useCallback(() => {
    setState("loading");
    getAssistantChat()
      .then((r) => {
        setMessages(r.messages);
        setState("ready");
      })
      .catch(() => setState("failed"));
  }, []);

  useEffect(() => {
    if (member) load();
  }, [member, load]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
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
    const mine: Message = {
      id: `local-${Date.now()}`,
      role: "user",
      text: said,
      list: null,
      at: new Date().toISOString(),
    };
    setMessages((m) => [...m, mine]);
    setDraft("");
    setProblem(null);
    setLimited(false);
    setSending(true);
    try {
      // This week's steps go along, when the step counter is on, so the answer uses the real count.
      const steps = await stepsForAgent();
      // `cards` tells the agent this build shows recipe cards, so a recipe comes as one that can be kept.
      const { reply } = await sendAssistantMessage(steps ? { text: said, steps, cards: true } : { text: said, cards: true });
      setMessages((m) => [...m, reply]);
      if (reply.list) refreshShoppingList();
    } catch (error) {
      const used = error instanceof ApiError && error.status === 429;
      // They switched Ask Sláinte off in Settings, so nothing was sent on.
      const refused = switchedOff(error);
      setLimited(used);
      // The message was not kept: hand it back so nothing typed is lost.
      setMessages((m) => m.filter((x) => x.id !== mine.id));
      setDraft(said);
      setProblem(
        used
          ? "That’s your 30 messages for today. You can ask again tomorrow."
          : refused
            ? CONSENT_COPY.agent.off
            : "Sláinte could not answer just now.",
      );
    } finally {
      setSending(false);
    }
  };

  const clear = (memory: boolean) => {
    setClearing(false);
    const before = messages;
    setMessages([]);
    setShowEarlier(false);
    clearAssistantChat({ memory }).catch(() => {
      setMessages(before);
      setProblem("The chat could not be cleared.");
    });
  };

  const top = (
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
        {(membership?.isAdmin ? SHORTCUTS : STARTERS).map((s) => (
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
        <Button testID="chat-earlier" variant="ghost" onPress={() => setShowEarlier((v) => !v)}>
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
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          contentContainerStyle={{ paddingBottom: 12 }}
          style={{ flex: 1 }}
        />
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
            editable={state === "ready"}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send"
            accessibilityState={{ disabled: !draft.trim() || sending }}
            disabled={!draft.trim() || sending || state !== "ready"}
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
    </KeyboardAvoidingView>
  );
}
