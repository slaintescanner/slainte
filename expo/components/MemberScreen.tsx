import { router, Stack } from "expo-router";
import type { ReactElement, ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

/**
 * The frame of a Sláinte+ page. The server checks membership again before it sends any data.
 * `footer` stays pinned under the page and above the keyboard, for members only.
 */
export function MemberScreen({ title, lead, children, footer, onScrollY, mark, label }: { title: string; lead: string; /** A handwritten word that finishes the title, and the full title read aloud. */ mark?: ReactNode; label?: string; children: () => ReactElement; footer?: (() => ReactElement | null) | undefined; onScrollY?: ((y: number) => void) | undefined }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { loading, membership, membershipLoading, membershipFailed, refresh } = useAccount();
  const waiting = loading || membershipLoading;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Back",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" scrollEventThrottle={32} onScroll={onScrollY ? (e) => onScrollY(e.nativeEvent.contentOffset.y) : undefined} contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40 }}>
        <ScreenTitle title={title} lead={lead} mark={mark} label={label} />
        {waiting ? (
          <View className="mx-margin gap-item rounded-[28px] bg-card p-margin">
            <View className="h-[16px] w-1/2 rounded-full bg-muted" />
            <View className="h-[12px] w-full rounded-full bg-muted" />
            <View className="h-[12px] w-3/4 rounded-full bg-muted" />
          </View>
        ) : membershipFailed ? (
          <MemberNote text="Your membership could not be checked." onRetry={refresh} />
        ) : membership?.isMember ? (
          children()
        ) : (
          <View testID="member-locked" className="items-center gap-item px-margin">
            <Text className="text-center text-[17px] text-muted-foreground">This is part of Sláinte+.</Text>
            <Button className="min-h-[48px] rounded-full px-[24px]" onPress={() => router.push("/plus")}>
              See Sláinte+
            </Button>
          </View>
        )}
      </ScrollView>
      {footer && !waiting && !membershipFailed && membership?.isMember ? footer() : null}
    </KeyboardAvoidingView>
  );
}

/** The loading, failed and empty lines the member pages share. */
export function MemberNote({ text, onRetry }: { text: string; onRetry?: (() => void) | undefined }) {
  return (
    <View className="items-center gap-item px-margin">
      <Text className="text-center text-[17px] text-muted-foreground">{text}</Text>
      {onRetry ? (
        <Button variant="tinted" onPress={onRetry}>
          Try again
        </Button>
      ) : null}
    </View>
  );
}

export function MemberSkeleton() {
  return (
    <View>
      {[0, 1, 2].map((i) => (
        <View key={i} className="mx-margin mb-item gap-item rounded-[28px] bg-card p-margin">
          <View className="h-[16px] w-1/2 rounded-full bg-muted" />
          <View className="h-[12px] w-full rounded-full bg-muted" />
          <View className="h-[12px] w-2/3 rounded-full bg-muted" />
        </View>
      ))}
    </View>
  );
}
