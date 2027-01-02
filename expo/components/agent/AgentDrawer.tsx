import { type Href } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, type FlatList as FlatListType, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ChatDay } from "@/lib/chat-days";
import { type ChatEntry, chatGroups, chatWhen } from "@/lib/conversations";
import { useReduceMotion } from "@/lib/motion";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

type Glyph = Parameters<typeof symbolProps>;

/** Where the menu can take someone. Every one is a screen the app already has. */
export type DrawerLink = { id: string; label: string; href: Href; tab?: boolean; glyph: Glyph };

const SLIDE_MS = 240;

function Row({
  glyph,
  label,
  detail,
  onPress,
  current,
  testID,
  trailing,
}: {
  glyph: Glyph;
  label: string;
  detail?: string | undefined;
  onPress: () => void;
  current?: boolean;
  testID?: string;
  /** A second control at the end of the row, outside the row's own press. */
  trailing?: ReactNode;
}) {
  const c = useThemeColors();
  return (
    <View className={`flex-row items-center rounded-[14px] ${current ? "bg-secondary" : ""}`}>
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      accessibilityState={{ selected: current === true }}
      onPress={onPress}
      className="min-h-[48px] flex-1 flex-row items-center gap-item rounded-[14px] px-[12px] py-[8px] active:bg-secondary"
    >
      <SymbolView {...symbolProps(...glyph)} tintColor={c.primary} size={20} />
      <View className="flex-1">
        <Text className="text-[16px] font-semibold text-foreground" numberOfLines={1}>
          {label}
        </Text>
        {detail ? (
          <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
            {detail}
          </Text>
        ) : null}
      </View>
    </Pressable>
    {trailing}
    </View>
  );
}

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-[12px] pb-inline pt-inset text-[13px] font-semibold uppercase text-muted-foreground" style={{ letterSpacing: 0.6 }}>
      {children}
    </Text>
  );
}

const COUNT = (n: number) => `${n} ${n === 1 ? "message" : "messages"}`;

type Item =
  | { kind: "heading"; id: string; label: string }
  | { kind: "original"; id: string }
  | { kind: "chat"; id: string; chat: ChatEntry }
  | { kind: "archived"; id: string; count: number }
  | { kind: "today"; id: string }
  | { kind: "day"; id: string; day: ChatDay }
  | { kind: "note"; id: string; text: string };

function Action({ glyph, label, onPress, testID }: { glyph: Glyph; label: string; onPress: () => void; testID: string }) {
  const c = useThemeColors();
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} className="min-h-[44px] flex-row items-center gap-item rounded-[12px] px-[12px] active:bg-secondary">
      <SymbolView {...symbolProps(...glyph)} tintColor={c.primary} size={18} />
      <Text className="flex-1 text-[15px] font-semibold text-foreground">{label}</Text>
    </Pressable>
  );
}

/** What can be done with one saved conversation: rename, pin, archive, or delete it behind a second press. */
function ChatActions({
  chat,
  onRename,
  onPin,
  onArchive,
  onDelete,
  onDone,
}: {
  chat: ChatEntry;
  onRename: (title: string) => void;
  onPin: (pinned: boolean) => void;
  onArchive: (archived: boolean) => void;
  onDelete: () => void;
  onDone: () => void;
}) {
  const [mode, setMode] = useState<"menu" | "rename" | "delete">("menu");
  const [name, setName] = useState(chat.title);
  if (mode === "rename") {
    const clean = name.replace(/\s+/g, " ").trim();
    return (
      <View testID="agent-chat-rename" className="gap-stack rounded-[18px] bg-card p-inset">
        <Input
          testID="agent-chat-rename-input"
          value={name}
          onChangeText={setName}
          maxLength={60}
          autoFocus
          accessibilityLabel="Chat name"
          returnKeyType="done"
          onSubmitEditing={() => {
            if (!clean) return;
            onRename(clean);
            onDone();
          }}
        />
        <View className="flex-row gap-stack">
          <Button
            testID="agent-chat-rename-save"
            className="flex-1 rounded-full"
            disabled={!clean}
            onPress={() => {
              onRename(clean);
              onDone();
            }}
          >
            Save
          </Button>
          <Button variant="ghost" className="flex-1" onPress={() => setMode("menu")}>
            Cancel
          </Button>
        </View>
      </View>
    );
  }
  if (mode === "delete") {
    return (
      <View testID="agent-chat-delete-confirm" className="gap-item rounded-[18px] bg-card p-inset">
        <Text className="text-[16px] font-bold text-foreground">Delete this chat?</Text>
        <Text className="text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
          Only “{chat.title}” and its messages go. Your other chats and what Sláinte remembers about you stay. This cannot be undone.
        </Text>
        <Pressable
          testID="agent-chat-delete-yes"
          accessibilityRole="button"
          onPress={() => {
            onDelete();
            onDone();
          }}
          className="min-h-[44px] items-center justify-center rounded-full bg-destructive px-inset active:opacity-80"
        >
          <Text className="text-[16px] font-semibold text-destructive-foreground">Delete this chat</Text>
        </Pressable>
        <Button testID="agent-chat-delete-no" variant="ghost" onPress={() => setMode("menu")}>
          Keep it
        </Button>
      </View>
    );
  }
  return (
    <View testID="agent-chat-actions" className="rounded-[18px] bg-card p-[4px]">
      <Action testID="agent-chat-rename-open" glyph={["pencil", { android: "edit" }]} label="Rename" onPress={() => setMode("rename")} />
      {chat.archived ? null : (
        <Action
          testID="agent-chat-pin"
          glyph={[chat.pinned ? "pin.slash" : "pin", { android: "push_pin" }]}
          label={chat.pinned ? "Unpin" : "Pin to the top"}
          onPress={() => {
            onPin(!chat.pinned);
            onDone();
          }}
        />
      )}
      <Action
        testID="agent-chat-archive"
        glyph={["archivebox", { android: "archive" }]}
        label={chat.archived ? "Move back to chats" : "Archive"}
        onPress={() => {
          onArchive(!chat.archived);
          onDone();
        }}
      />
      <Action testID="agent-chat-delete" glyph={["trash", { android: "delete" }]} label="Delete chat" onPress={() => setMode("delete")} />
    </View>
  );
}

/**
 * The Agent's slide-out menu: a new chat, the original chat and every saved one, the days of the
 * chat that is open, the tools the app already has, Settings, and clearing the original chat behind
 * a second press. It draws over the tab bar and leaves the chat underneath exactly as it was.
 */
export function AgentDrawer({
  open,
  onClose,
  today,
  days,
  viewing,
  links,
  chats,
  chatsFailed,
  thread,
  starting,
  onNew,
  onOpen,
  onRename,
  onPin,
  onArchive,
  onDelete,
  onRetryChats,
  onToday,
  onDay,
  onGo,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  /** Messages in today's part of the open chat. */
  today: number;
  days: readonly ChatDay[];
  /** Earlier days are on screen right now, rather than today alone. */
  viewing: boolean;
  links: readonly DrawerLink[];
  /** Saved conversations, as the server last listed them. */
  chats: readonly ChatEntry[];
  chatsFailed: boolean;
  /** The saved conversation that is open, or null for the original chat. */
  thread: string | null;
  /** A new chat is being made. */
  starting: boolean;
  onNew: () => void;
  onOpen: (id: string | null) => void;
  onRename: (id: string, title: string) => void;
  onPin: (id: string, pinned: boolean) => void;
  onArchive: (id: string, archived: boolean) => void;
  onDelete: (id: string) => void;
  onRetryChats: () => void;
  onToday: () => void;
  onDay: (key: string) => void;
  onGo: (link: DrawerLink) => void;
  onClear: (memory: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const reduce = useReduceMotion();
  const window = useWindowDimensions();
  const width = Math.min(340, Math.round(window.width * 0.86));
  const slide = useSharedValue(0);
  // Stays mounted while it slides away, then leaves.
  const [shown, setShown] = useState(false);
  const [confirm, setConfirm] = useState<"chat" | "memory" | null>(null);
  // The saved conversation whose actions are open under its row.
  const [acting, setActing] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const list = useRef<FlatListType<Item>>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (open) {
      setConfirm(null);
      setActing(null);
      setShown(true);
      slide.value = withTiming(1, { duration: reduce ? 0 : SLIDE_MS, easing: Easing.out(Easing.cubic) });
    } else {
      // Closed from outside, such as an account change: gone at once.
      slide.value = 0;
      setShown(false);
      setShowArchived(false);
    }
  }, [open, reduce, slide]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // Slides away, then tells the screen, then does whatever the press was for.
  const leave = useCallback(
    (then?: () => void) => {
      const wait = reduce ? 0 : SLIDE_MS - 40;
      slide.value = withTiming(0, { duration: wait, easing: Easing.in(Easing.cubic) });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        onClose();
        then?.();
      }, wait);
    },
    [onClose, reduce, slide],
  );
  const close = useCallback(() => leave(), [leave]);

  const dim = useAnimatedStyle(() => ({ opacity: slide.value * 0.45 }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateX: (slide.value - 1) * width }] }));

  const items = useMemo<Item[]>(() => {
    const groups = chatGroups(chats);
    const rows: Item[] = [{ kind: "heading", id: "h-chats", label: "Chats" }, { kind: "original", id: "original" }];
    for (const chat of [...groups.pinned, ...groups.recent]) rows.push({ kind: "chat", id: `chat-${chat.id}`, chat });
    if (chatsFailed) rows.push({ kind: "note", id: "chats-failed", text: "failed" });
    if (groups.archived.length > 0) {
      rows.push({ kind: "archived", id: "archived", count: groups.archived.length });
      if (showArchived) for (const chat of groups.archived) rows.push({ kind: "chat", id: `chat-${chat.id}`, chat });
    }
    rows.push({ kind: "heading", id: "h-days", label: "Days in this chat" }, { kind: "today", id: "today" });
    if (days.length === 0) rows.push({ kind: "note", id: "no-days", text: "Earlier days show here once this chat has run for more than one day." });
    for (const day of days) rows.push({ kind: "day", id: `day-${day.key}`, day });
    return rows;
  }, [chats, chatsFailed, days, showArchived]);

  const head = (
    <View>
      <View className="min-h-[44px] flex-row items-center pl-[12px]">
        <Text accessibilityRole="header" className="flex-1 text-[22px] font-extrabold text-primary" style={{ letterSpacing: -0.3 }}>
          Ask Sláinte
        </Text>
        <Pressable
          testID="agent-drawer-close"
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          onPress={close}
          className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary"
        >
          <SymbolView {...symbolProps("xmark", { android: "close" })} tintColor={c.primary} size={18} />
        </Pressable>
      </View>
      <Pressable
        testID="agent-drawer-new"
        accessibilityRole="button"
        accessibilityLabel="New chat"
        accessibilityState={{ busy: starting, disabled: starting }}
        disabled={starting}
        onPress={() => leave(onNew)}
        className={`mt-stack min-h-[48px] flex-row items-center justify-center gap-stack rounded-full bg-primary px-inset active:opacity-80 ${starting ? "opacity-50" : ""}`}
      >
        <SymbolView {...symbolProps("square.and.pencil", { android: "edit_note" })} tintColor={c.primaryForeground} size={18} />
        <Text className="text-[16px] font-semibold text-primary-foreground">New chat</Text>
      </Pressable>
    </View>
  );

  const confirming = confirm !== null;
  const foot = (
    <View>
      <Heading>Your tools</Heading>
      {links.map((link) => (
        <Row key={link.id} testID={`agent-drawer-${link.id}`} glyph={link.glyph} label={link.label} onPress={() => leave(() => onGo(link))} />
      ))}
      {/* Clearing is for the original chat alone. A saved chat is deleted from its own row, and memory is never cleared from one. */}
      {thread !== null ? null : (
        <>
          <Heading>Original chat and memory</Heading>
          {confirming ? (
            <View testID="agent-drawer-confirm" className="gap-item rounded-[18px] bg-card p-inset">
              <Text className="text-[16px] font-bold text-foreground">
                {confirm === "memory" ? "Clear the original chat and memory?" : "Clear the original chat?"}
              </Text>
              <Text className="text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
                {confirm === "memory"
                  ? "Every message in the original chat goes, and Sláinte forgets the goals and details it has saved about you. Your other chats stay. This cannot be undone."
                  : "Every message in the original chat goes, today and earlier days. Your other chats and what Sláinte remembers about you stay. This cannot be undone."}
              </Text>
              <Pressable
                testID="agent-drawer-confirm-yes"
                accessibilityRole="button"
                onPress={() => {
                  const memory = confirm === "memory";
                  leave(() => onClear(memory));
                }}
                className="min-h-[44px] items-center justify-center rounded-full bg-destructive px-inset active:opacity-80"
              >
                <Text className="text-[16px] font-semibold text-destructive-foreground">
                  {confirm === "memory" ? "Clear chat and memory" : "Clear chat"}
                </Text>
              </Pressable>
              <Button testID="agent-drawer-confirm-no" variant="ghost" onPress={() => setConfirm(null)}>
                Keep it
              </Button>
            </View>
          ) : (
            <>
              {today + days.length > 0 ? (
                <Row testID="agent-drawer-clear" glyph={["trash", { android: "delete" }]} label="Clear chat" onPress={() => setConfirm("chat")} />
              ) : null}
              <Row
                testID="agent-drawer-clear-memory"
                glyph={["trash", { android: "delete" }]}
                label="Clear chat and memory"
                detail="Also forgets what Sláinte has saved about you"
                onPress={() => setConfirm("memory")}
              />
            </>
          )}
        </>
      )}
    </View>
  );

  const render = ({ item }: { item: Item }) => {
    if (item.kind === "heading") return <Heading>{item.label}</Heading>;
    if (item.kind === "original") {
      return (
        <Row
          testID="agent-drawer-original"
          glyph={["bubble.left.and.bubble.right", { android: "forum" }]}
          label="Original chat"
          detail="Your first chat, kept as it is"
          current={thread === null}
          onPress={() => leave(() => onOpen(null))}
        />
      );
    }
    if (item.kind === "chat") {
      const { chat } = item;
      const openActions = acting === chat.id;
      return (
        <View>
          <Row
            testID={`agent-drawer-chat-${chat.id}`}
            glyph={chat.pinned && !chat.archived ? ["pin", { android: "push_pin" }] : chat.archived ? ["archivebox", { android: "archive" }] : ["bubble.left", { android: "chat_bubble" }]}
            label={chat.title}
            detail={chatWhen(chat, new Date())}
            current={thread === chat.id}
            onPress={() => leave(() => onOpen(chat.id))}
            trailing={
              <Pressable
                testID={`agent-drawer-chat-more-${chat.id}`}
                accessibilityRole="button"
                accessibilityLabel={`More for ${chat.title}`}
                accessibilityState={{ expanded: openActions }}
                onPress={() => setActing(openActions ? null : chat.id)}
                className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary"
              >
                <SymbolView {...symbolProps("ellipsis", { android: "more_horiz" })} tintColor={c.mutedForeground} size={18} />
              </Pressable>
            }
          />
          {openActions ? (
            <ChatActions
              chat={chat}
              onRename={(title) => onRename(chat.id, title)}
              onPin={(pinned) => onPin(chat.id, pinned)}
              onArchive={(archived) => onArchive(chat.id, archived)}
              onDelete={() => onDelete(chat.id)}
              onDone={() => setActing(null)}
            />
          ) : null}
        </View>
      );
    }
    if (item.kind === "archived") {
      return (
        <Row
          testID="agent-drawer-archived"
          glyph={[showArchived ? "chevron.up" : "chevron.down", { android: showArchived ? "expand_less" : "expand_more" }]}
          label={`Archived (${item.count})`}
          onPress={() => setShowArchived((v) => !v)}
        />
      );
    }
    if (item.kind === "today") {
      return (
        <Row
          testID="agent-drawer-today"
          glyph={["bubble.left", { android: "chat_bubble" }]}
          label="Today"
          detail={today > 0 ? COUNT(today) : "Nothing asked yet today"}
          current={!viewing}
          onPress={() => leave(onToday)}
        />
      );
    }
    if (item.kind === "day") {
      const { day } = item;
      return (
        <Row
          testID={`agent-drawer-day-${day.key}`}
          glyph={["clock", { android: "schedule" }]}
          label={day.label}
          detail={day.preview ? `${COUNT(day.count)} · ${day.preview}` : COUNT(day.count)}
          onPress={() => leave(() => onDay(day.key))}
        />
      );
    }
    if (item.id === "chats-failed") {
      return (
        <View className="flex-row items-center gap-stack px-[12px] py-stack">
          <Text className="flex-1 text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
            Your saved chats could not be loaded.
          </Text>
          <Button testID="agent-drawer-chats-retry" variant="ghost" onPress={onRetryChats}>
            Try again
          </Button>
        </View>
      );
    }
    return (
      <Text className="px-[12px] py-stack text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
        {item.text}
      </Text>
    );
  };

  return (
    <Modal visible={shown} transparent animationType="none" statusBarTranslucent onRequestClose={close}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <Animated.View style={[StyleSheet.absoluteFill, dim]}>
          <Pressable testID="agent-drawer-backdrop" accessibilityRole="button" accessibilityLabel="Close menu" onPress={close} className="flex-1 bg-black" />
        </Animated.View>
        <Animated.View style={[styles.panel, { width }, panel]} accessibilityViewIsModal onAccessibilityEscape={close}>
          <View testID="agent-drawer" className="flex-1 bg-background">
            <FlatList
              ref={list}
              // The question sits at the foot of the menu, so bring it into view when it appears.
              onContentSizeChange={() => {
                if (confirm) list.current?.scrollToEnd({ animated: true });
              }}
              data={items}
              keyExtractor={(i) => i.id}
              renderItem={render}
              ListHeaderComponent={head}
              ListFooterComponent={foot}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24, paddingLeft: insets.left + 8, paddingRight: 8 }}
            />
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: "absolute", top: 0, bottom: 0, left: 0 },
});
