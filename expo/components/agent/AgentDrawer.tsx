import { type Href } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlatList, type FlatList as FlatListType, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import type { ChatDay } from "@/lib/chat-days";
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
}: {
  glyph: Glyph;
  label: string;
  detail?: string | undefined;
  onPress: () => void;
  current?: boolean;
  testID?: string;
}) {
  const c = useThemeColors();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      accessibilityState={{ selected: current === true }}
      onPress={onPress}
      className={`min-h-[48px] flex-row items-center gap-item rounded-[14px] px-[12px] py-[8px] active:bg-secondary ${current ? "bg-secondary" : ""}`}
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

/**
 * The Agent's slide-out menu: today's chat, the earlier days that hold real messages, the tools the
 * app already has, Settings, and clearing the chat behind a second press. It draws over the tab bar
 * and leaves the chat underneath exactly as it was.
 */
export function AgentDrawer({
  open,
  onClose,
  today,
  days,
  viewing,
  links,
  onToday,
  onDay,
  onGo,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  /** Messages in today's chat. */
  today: number;
  days: readonly ChatDay[];
  /** Earlier days are on screen right now, rather than today alone. */
  viewing: boolean;
  links: readonly DrawerLink[];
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
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const list = useRef<FlatListType<ChatDay>>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (open) {
      setConfirm(null);
      setShown(true);
      slide.value = withTiming(1, { duration: reduce ? 0 : SLIDE_MS, easing: Easing.out(Easing.cubic) });
    } else {
      // Closed from outside, such as an account change: gone at once.
      slide.value = 0;
      setShown(false);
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
      <Heading>Chat</Heading>
      <Row
        testID="agent-drawer-today"
        glyph={["bubble.left", { android: "chat_bubble" }]}
        label="Today’s chat"
        detail={today > 0 ? COUNT(today) : "Nothing asked yet today"}
        current={!viewing}
        onPress={() => leave(onToday)}
      />
      <Heading>Earlier days</Heading>
    </View>
  );

  const confirming = confirm !== null;
  const foot = (
    <View>
      <Heading>Your tools</Heading>
      {links.map((link) => (
        <Row key={link.id} testID={`agent-drawer-${link.id}`} glyph={link.glyph} label={link.label} onPress={() => leave(() => onGo(link))} />
      ))}
      <Heading>Chat and memory</Heading>
      {confirming ? (
        <View testID="agent-drawer-confirm" className="gap-item rounded-[18px] bg-card p-inset">
          <Text className="text-[16px] font-bold text-foreground">
            {confirm === "memory" ? "Clear the chat and memory?" : "Clear this chat?"}
          </Text>
          <Text className="text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
            {confirm === "memory"
              ? "Every message goes, and Sláinte forgets the goals and details it has saved about you. This cannot be undone."
              : "Every message goes, today and earlier days. What Sláinte remembers about you stays. This cannot be undone."}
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
    </View>
  );

  return (
    <Modal visible={shown} transparent animationType="none" statusBarTranslucent onRequestClose={close}>
      <View style={styles.fill}>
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
              data={days}
              keyExtractor={(d) => d.key}
              renderItem={({ item }) => (
                <Row
                  testID={`agent-drawer-day-${item.key}`}
                  glyph={["clock", { android: "schedule" }]}
                  label={item.label}
                  detail={item.preview ? `${COUNT(item.count)} · ${item.preview}` : COUNT(item.count)}
                  onPress={() => leave(() => onDay(item.key))}
                />
              )}
              ListHeaderComponent={head}
              ListEmptyComponent={
                <Text className="px-[12px] py-stack text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
                  Earlier days show here once you have chatted on more than one day.
                </Text>
              }
              ListFooterComponent={foot}
              contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24, paddingLeft: insets.left + 8, paddingRight: 8 }}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  panel: { position: "absolute", top: 0, bottom: 0, left: 0 },
});
