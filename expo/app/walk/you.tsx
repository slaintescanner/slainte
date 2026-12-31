import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { GoalRing } from "@/components/walk/drawings";
import { CARD, cardEdge, HEADING, leaveWalking, Note, Skeleton, Stat, StatRow, WalkTop, YouSignature } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { setWalkGoal } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { countyShapes } from "@/lib/ireland";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { kmText, stepsText } from "@/lib/walk-format";
import { loadWalks, rememberGoal, useWalks } from "@/lib/walks";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const GOAL_STEP_M = 5000;

function Row({ icon, label, detail, onPress, last }: { icon: Parameters<typeof symbolProps>[0]; label: string; detail?: string; onPress: () => void; last?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[56px] flex-row items-center gap-item border-border px-inset active:bg-secondary" style={{ borderBottomWidth: last ? 0 : hairline }}>
      <SymbolView {...symbolProps(icon)} tintColor={c.foreground} size={20} />
      <Text className="flex-1 text-[17px] text-foreground">{label}</Text>
      {detail ? <Text className="text-[15px] text-muted-foreground">{detail}</Text> : null}
      <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={14} />
    </Pressable>
  );
}

// The walker's own page: this week, the goal, everything so far, what has been earned, and the ways into history and Irish words.
export default function WalkYou() {
  const c = useThemeColors();
  const clearance = useWalkBarClearance();
  const { session } = useSession();
  const { status, summary } = useWalks();
  const [goalFailed, setGoalFailed] = useState(false);
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );

  const meta = (session?.user.user_metadata ?? {}) as { full_name?: unknown; name?: unknown };
  const name = [meta.full_name, meta.name].find((v): v is string => typeof v === "string" && v.trim().length > 0)?.trim() ?? session?.user.email?.split("@")[0] ?? "You";
  const irish = countyShapes().filter((s) => s.land === "Ireland").map((s) => s.name);

  const changeGoal = (by: number) => {
    if (!summary) return;
    const next = Math.max(GOAL_STEP_M, Math.min(200_000, summary.goalM + by));
    if (next === summary.goalM) return;
    const before = summary.goalM;
    tick();
    setGoalFailed(false);
    rememberGoal(next);
    setWalkGoal({ goalM: next }).catch(() => {
      rememberGoal(before);
      setGoalFailed(true);
    });
  };

  const today = (new Date().getDay() + 6) % 7;
  return (
    <View className="flex-1 bg-background">
      <WalkTop title="You" lead={name} mark={<YouSignature />} />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 8, paddingBottom: clearance, gap: 12 }}>
        {status === "failed" ? (
          <Note text="Your walking figures could not be loaded." action="Try again" onPress={loadWalks} />
        ) : !summary ? (
          <Skeleton rows={3} />
        ) : (
          <>
            <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
              <View className="flex-row items-center justify-between gap-item">
                <View className="flex-1">
                  <Text className={cn("text-[17px] font-bold", HEADING)}>This week</Text>
                  <Text className={cn("text-[34px] font-extrabold", HEADING)} style={{ lineHeight: 41, fontVariant: ["tabular-nums"] }}>
                    {kmText(summary.weekM)}
                  </Text>
                  <Text className="text-[15px] text-muted-foreground">of {kmText(summary.goalM)} goal</Text>
                </View>
                <GoalRing part={summary.goalM ? summary.weekM / summary.goalM : 0} size={88} />
              </View>
              <View className="h-[72px] flex-row items-end gap-stack" accessible accessibilityRole="image" accessibilityLabel={`Distance each day this week: ${summary.week.map((m, i) => `${DAY_NAMES[i]} ${kmText(m)}`).join(", ")}`}>
                {DAYS.map((d, i) => {
                  const m = summary.week[i] ?? 0;
                  const max = Math.max(...summary.week, 1);
                  return (
                    <View key={i} className="flex-1 items-center gap-inline">
                      <View className="w-full rounded-[6px]" style={{ height: m > 0 ? Math.max(6, Math.round((m / max) * 46)) : 6, backgroundColor: m > 0 ? walkColors.accent : c.muted, opacity: m > 0 ? 1 : 0.9 }} />
                      <Text className="text-[12px]" style={{ color: i === today ? c.foreground : c.mutedForeground, fontWeight: i === today ? "700" : "400" }}>
                        {d}
                      </Text>
                    </View>
                  );
                })}
              </View>
              <View className="flex-row items-center justify-between border-border pt-stack" style={{ borderTopWidth: hairline }}>
                <Text className="text-[16px] text-foreground">Weekly goal</Text>
                <View className="flex-row items-center gap-stack">
                  <Pressable accessibilityRole="button" accessibilityLabel="Lower the weekly goal by 5 kilometres" disabled={summary.goalM <= GOAL_STEP_M} onPress={() => changeGoal(-GOAL_STEP_M)} className="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-60" style={{ opacity: summary.goalM <= GOAL_STEP_M ? 0.4 : 1 }}>
                    <SymbolView {...symbolProps("minus")} tintColor={c.foreground} size={16} />
                  </Pressable>
                  <Text testID="weekly-goal" className={cn("min-w-[64px] text-center text-[17px] font-bold", HEADING)} style={{ fontVariant: ["tabular-nums"] }}>
                    {kmText(summary.goalM)}
                  </Text>
                  <Pressable accessibilityRole="button" accessibilityLabel="Raise the weekly goal by 5 kilometres" disabled={summary.goalM >= 200_000} onPress={() => changeGoal(GOAL_STEP_M)} className="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-60">
                    <SymbolView {...symbolProps("plus")} tintColor={c.foreground} size={16} />
                  </Pressable>
                </View>
              </View>
              {goalFailed ? <Text className="text-[14px]" style={{ color: c.destructive }}>Your goal could not be saved. Try again.</Text> : null}
            </View>

            <Text accessibilityRole="header" className={cn("mt-item text-[22px] font-extrabold", HEADING)}>
              All-time stats
            </Text>
            <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
              <StatRow>{[<Stat key="d" value={stepsText(summary.totals.distanceM)} label="Steps taken" />, <Stat key="w" value={summary.totals.walks.toLocaleString("en-IE")} label="Walks" />]}</StatRow>
              <StatRow>
                {[
                  <Stat key="c" value={`${summary.totals.counties.filter((n) => irish.includes(n)).length} / ${irish.length}`} label="Irish counties visited" />,
                  <Stat key="s" value={`${summary.streakDays} ${summary.streakDays === 1 ? "day" : "days"}`} label="Streak" />,
                ]}
              </StatRow>
            </View>

            <Text accessibilityRole="header" className={cn("mt-item text-[22px] font-extrabold", HEADING)}>
              Achievements
            </Text>
            <View className={cn(CARD, "flex-row flex-wrap p-stack")} style={{ ...cardEdge, borderColor: c.border }}>
              {summary.achievements.map((a) => (
                <View key={a.id} accessible accessibilityLabel={`${a.title}, ${a.earned ? "earned" : "not earned yet"}`} className="w-1/2 flex-row items-center gap-stack p-stack" style={{ opacity: a.earned ? 1 : 0.45 }}>
                  <View className="h-[32px] w-[32px] items-center justify-center rounded-full" style={{ backgroundColor: a.earned ? walkColors.accent : c.muted }}>
                    <SymbolView {...symbolProps(a.earned ? "checkmark" : "lock")} tintColor={a.earned ? walkColors.accentInk : c.mutedForeground} size={14} />
                  </View>
                  <Text className="flex-1 text-[15px] font-semibold text-foreground">{a.title}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View className={cn(CARD, "mt-item overflow-hidden")} style={{ ...cardEdge, borderColor: c.border }}>
          <Row icon="list.bullet" label="My walk history" onPress={() => router.push("/walk/history")} />
          <Row icon="book" label="My Irish words" {...(summary ? { detail: String(summary.words) } : {})} onPress={() => router.push("/walk/words")} />
          <Row icon="arrow.left" label="Back to Sláinte" onPress={leaveWalking} last />
        </View>
      </ScrollView>
    </View>
  );
}
