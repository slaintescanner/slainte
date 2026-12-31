import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { GoalRing } from "@/components/walk/drawings";
import { AccentButton, CARD, cardEdge, HEADING, Note, Skeleton, WalksSignature, WalkTop } from "@/components/walk/parts";
import { WalkRow } from "@/components/walk/WalkRow";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { readable } from "@/lib/layout";
import { useSteps } from "@/lib/steps";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { greeting, kmText } from "@/lib/walk-format";
import { distanceText, walkFigures } from "@/lib/walk-rule";
import { sendPendingWalks, useWalkSession } from "@/lib/walk-session";
import { loadWalks, useWalks } from "@/lib/walks";

function Small({ icon, label, value, onPress, hint }: { icon: Parameters<typeof symbolProps>[0]; label: string; value: string; onPress?: () => void; hint?: string }) {
  const c = useThemeColors();
  const body = (
    <>
      <SymbolView {...symbolProps(icon)} tintColor={c.mutedForeground} size={24} />
      <View className="flex-1">
        <Text numberOfLines={1} className="text-[13px] text-muted-foreground">
          {label}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit className={cn("text-[22px] font-extrabold", HEADING)} style={{ fontVariant: ["tabular-nums"] }}>
          {value}
        </Text>
      </View>
    </>
  );
  const frame = cn(CARD, "min-h-[72px] flex-1 flex-row items-center gap-item p-item");
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${value}`} accessibilityHint={hint} onPress={onPress} className={cn(frame, "active:bg-secondary")} style={{ ...cardEdge, borderColor: c.border }}>
      {body}
    </Pressable>
  ) : (
    <View accessible accessibilityLabel={`${label}, ${value}`} className={frame} style={{ ...cardEdge, borderColor: c.border }}>
      {body}
    </View>
  );
}

// The walking section's first screen: this week against the goal, today, the way into a walk and the latest walks.
export default function WalkHome() {
  const c = useThemeColors();
  const clearance = useWalkBarClearance();
  const { status, walks, summary } = useWalks();
  const { session, pending } = useWalkSession();
  const steps = useSteps();
  const [sending, setSending] = useState(false);
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );

  const live = session ? walkFigures(session.points) : null;
  const retry = () => {
    setSending(true);
    void sendPendingWalks()
      .then((sent) => sent > 0 && loadWalks())
      .finally(() => setSending(false));
  };

  return (
    <View className="flex-1 bg-background">
      <WalkTop title="Your walks" lead={greeting()} mark={<WalksSignature />} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 8, paddingBottom: clearance, gap: 12 }}>
        {status === "failed" ? (
          <Note text="Your walks could not be loaded." action="Try again" onPress={loadWalks} />
        ) : !summary ? (
          <Skeleton rows={2} />
        ) : (
          <>
            <View className={cn(CARD, "flex-row items-center justify-between gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
              <View className="flex-1">
                <Text className="text-[15px] text-muted-foreground">This week</Text>
                <Text testID="week-distance" className={cn("text-[40px] font-extrabold", HEADING)} style={{ lineHeight: 48, letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
                  {kmText(summary.weekM)}
                </Text>
                <Text className="text-[15px] text-muted-foreground">of {kmText(summary.goalM)} goal</Text>
              </View>
              <GoalRing part={summary.goalM ? summary.weekM / summary.goalM : 0} />
            </View>
            <View className="flex-row gap-item">
              <Small
                icon="figure.walk"
                label="Today's steps"
                value={steps.state === "counting" && steps.steps !== null ? steps.steps.toLocaleString("en-IE") : "–"}
                onPress={() => router.push("/plus/steps")}
                hint="Opens the step counter"
              />
              <Small icon="map" label="Today's distance" value={kmText(summary.todayM)} />
            </View>
          </>
        )}

        {session ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/walk/record")}
            className={cn(CARD, "min-h-[64px] flex-row items-center gap-item p-inset active:bg-secondary")}
            style={{ borderWidth: 1.5, borderColor: walkColors.accent }}
          >
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: session.state === "recording" ? c.destructive : walkColors.accent }} />
            <View className="flex-1">
              <Text className={cn("text-[17px] font-bold", HEADING)}>
                {session.state === "recording" ? "Walk in progress" : session.state === "paused" ? "Walk paused" : "Walk ready to save"}
              </Text>
              <Text className="text-[14px] text-muted-foreground">{distanceText(live?.distanceM ?? 0)} so far. Tap to go back to it.</Text>
            </View>
            <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={14} />
          </Pressable>
        ) : (
          <AccentButton testID="start-walk" label="Start Walk" icon={{ sf: "figure.walk" }} onPress={() => router.push("/walk/record")} />
        )}

        {pending > 0 ? (
          <View className={cn(CARD, "gap-stack p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
            <Text className="text-[16px] text-foreground" style={{ lineHeight: 22 }}>
              {pending === 1 ? "1 walk is" : `${pending} walks are`} kept on this phone and will be saved to your account when there is signal.
            </Text>
            <Pressable accessibilityRole="button" disabled={sending} onPress={retry} className="min-h-[44px] justify-center self-start active:opacity-60">
              <Text className={cn("text-[16px] font-bold", HEADING)}>{sending ? "Sending" : "Send now"}</Text>
            </Pressable>
          </View>
        ) : null}

        <View className="mt-item flex-row items-center justify-between">
          <Text accessibilityRole="header" className={cn("text-[22px] font-extrabold", HEADING)}>
            Recent walks
          </Text>
          {walks.length > 3 ? (
            <Pressable accessibilityRole="button" onPress={() => router.push("/walk/history")} className="min-h-[44px] justify-center pl-item active:opacity-60">
              <Text className={cn("text-[16px] font-bold", HEADING)}>View all</Text>
            </Pressable>
          ) : null}
        </View>
        {status === "loading" && !walks.length ? (
          <View className="h-[84px] rounded-[20px] bg-muted" />
        ) : walks.length ? (
          walks.slice(0, 3).map((w) => <WalkRow key={w.id} walk={w} />)
        ) : status === "ready" ? (
          <Text className="text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Your walks will be listed here once you have recorded one.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
