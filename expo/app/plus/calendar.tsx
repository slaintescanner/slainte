import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BackHandler, Linking, Pressable, Text, TextInput, View } from "react-native";

import { MemberNote, MemberScreen } from "@/components/MemberScreen";
import { CalendarSignature } from "@/components/walk/parts";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { addTraining, deleteTraining, listTraining, type ListTrainingOutput, updateTraining } from "@/lib/api.gen";
import { monthGrid, shiftMonth, shortSteps } from "@/lib/calendar-rule";
import { success, tick } from "@/lib/haptics";
import { useStepDays } from "@/lib/step-days";
import { dayKey } from "@/lib/steps-rule";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { showVideoIdeas, VIDEO_IDEAS, youtubeSearchUrl } from "@/lib/video-ideas";
import { planWorkout } from "@/lib/agent-cards";
import { type WorkoutKind, WORKOUTS, workoutFor } from "@/lib/workouts";

type Entry = ListTrainingOutput["entries"][number];

/** The workout an entry stands for: its own plan when it carries one, such as one the agent wrote, else a loaded workout. */
function entryWorkout(entry: Entry) {
  return entry.plan ? planWorkout(entry.workout, entry.plan) : workoutFor(entry.workout);
}
type Load = { status: "loading" } | { status: "failed" } | { status: "ready" };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// One colour per kind of day, each with its dark pair; rest stays quiet.
// `done` is the solid version a finished workout takes in a calendar cell.
const KIND: Record<WorkoutKind, { box: string; ink: string; doneBox: string; doneInk: string }> = {
  upper: { box: "bg-[#48bb54]/15", ink: "text-[#1f7a2c] dark:text-[#8be093]", doneBox: "bg-[#48bb54]", doneInk: "text-[#0f3527]" },
  lower: { box: "bg-[#3b82f6]/15", ink: "text-[#1d4ed8] dark:text-[#93c5fd]", doneBox: "bg-[#1d4ed8] dark:bg-[#93c5fd]", doneInk: "text-white dark:text-[#0b1f4d]" },
  conditioning: { box: "bg-[#fa8615]/15", ink: "text-[#a85300] dark:text-[#ffb46b]", doneBox: "bg-[#fa8615]", doneInk: "text-[#3d1e00]" },
  rest: { box: "bg-muted", ink: "text-muted-foreground", doneBox: "bg-muted-foreground", doneInk: "text-background" },
};
type Status = "planned" | "completed" | "skipped";

/** A pill small enough for a calendar cell. A finished workout is solid, a planned one tinted, a skipped one struck through. */
function CellPill({ label, box, ink, struck }: { label: string; box: string; ink: string; struck?: boolean }) {
  return (
    <View className={cn("w-full rounded-[6px] px-[3px] py-[2px]", box)}>
      <Text numberOfLines={1} ellipsizeMode="clip" className={cn("text-center text-[11px] font-bold", ink, struck ? "line-through opacity-60" : "")} style={{ lineHeight: 14 }}>
        {label}
      </Text>
    </View>
  );
}

function longDay(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" });
}

function Calendar() {
  const c = useThemeColors();
  const toast = useToast();
  const today = dayKey(new Date());
  const [page, setPage] = useState(() => ({ year: new Date().getFullYear(), month: new Date().getMonth() }));
  const [selected, setSelected] = useState(today);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [load, setLoad] = useState<Load>({ status: "loading" });
  // Whether anything has ever been put on the calendar, on any date; unknown until the server says.
  const [started, setStarted] = useState<boolean | undefined>(undefined);
  const [open, setOpen] = useState<string | null>(null);
  // A tapped day opens full size in place of the month; the back arrow returns to the month.
  const [zoomed, setZoomed] = useState(false);
  useEffect(() => {
    if (!zoomed) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      setZoomed(false);
      return true;
    });
    return () => sub.remove();
  }, [zoomed]);
  const { days: stepDays, goal, on: stepsOn } = useStepDays();

  const weeks = useMemo(() => monthGrid(page.year, page.month), [page]);
  const from = weeks[0]?.[0]?.key ?? today;
  const to = weeks[weeks.length - 1]?.[6]?.key ?? today;

  const fetchPage = useCallback(() => {
    let alive = true;
    setLoad({ status: "loading" });
    listTraining({ from, to })
      .then((r) => {
        if (!alive) return;
        setEntries(r.entries);
        setStarted(r.started);
        setLoad({ status: "ready" });
      })
      .catch(() => alive && setLoad({ status: "failed" }));
    return () => {
      alive = false;
    };
  }, [from, to]);
  useEffect(fetchPage, [fetchPage]);

  const byDay = useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of entries) map.set(e.day, [...(map.get(e.day) ?? []), e]);
    return map;
  }, [entries]);

  const move = (by: number) => {
    tick();
    setPage((p) => shiftMonth(p.year, p.month, by));
  };
  const goToday = () => {
    const now = new Date();
    setPage({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(today);
  };

  const failed = (message: string) => toast.show({ message });

  const add = (workout: string, restore?: Pick<Entry, "status" | "notes" | "plan">) => {
    tick();
    const temp: Entry = { id: `new-${Date.now()}`, day: selected, workout, status: restore?.status ?? "planned", notes: restore?.notes ?? "", completedAt: null, plan: restore?.plan ?? null };
    setEntries((list) => [...list, temp]);
    addTraining({ day: selected, workout, ...(restore?.plan ? { plan: restore.plan } : {}) })
      .then(async ({ entry }) => {
        const was: Status = restore?.status === "completed" || restore?.status === "skipped" ? restore.status : "planned";
        const kept = restore && (was !== "planned" || restore.notes) ? (await updateTraining({ id: entry.id, status: was, notes: restore.notes })).entry : entry;
        setEntries((list) => list.map((e) => (e.id === temp.id ? kept : e)));
      })
      .catch(() => {
        setEntries((list) => list.filter((e) => e.id !== temp.id));
        failed("That workout could not be added. Check your connection and try again.");
      });
  };

  const change = (entry: Entry, patch: { status?: Status; notes?: string }) => {
    if (entry.id.startsWith("new-")) return;
    setEntries((list) => list.map((e) => (e.id === entry.id ? { ...e, ...patch } : e)));
    updateTraining({ id: entry.id, ...patch })
      .then((r) => setEntries((list) => list.map((e) => (e.id === entry.id ? r.entry : e))))
      .catch(() => {
        setEntries((list) => list.map((e) => (e.id === entry.id ? entry : e)));
        failed("That change could not be saved. Check your connection and try again.");
      });
  };

  const remove = (entry: Entry) => {
    if (entry.id.startsWith("new-")) return;
    setEntries((list) => list.filter((e) => e.id !== entry.id));
    deleteTraining({ id: entry.id })
      .then(() =>
        toast.show({
          message: `${entryWorkout(entry).name} removed`,
          action: { label: "Undo", onPress: () => add(entry.workout, entry) },
        }),
      )
      .catch(() => {
        setEntries((list) => [...list, entry]);
        failed("That workout could not be removed. Check your connection and try again.");
      });
  };

  const title = new Date(page.year, page.month, 1).toLocaleDateString("en-IE", { month: "long", year: "numeric" });
  const dayEntries = byDay.get(selected) ?? [];
  const daySteps = stepDays[selected];

  return (
    <View>
      {zoomed ? null : (
      <View>
      {/* Month, with the arrows either side. */}
      <View className="mx-margin mb-item flex-row items-center gap-stack">
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => move(-1)} className="h-[44px] w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary">
          <SymbolView {...symbolProps("chevron.left", { android: "chevron_left" })} tintColor={c.primary} size={18} />
        </Pressable>
        <Text accessibilityRole="header" className="flex-1 text-center text-[20px] font-extrabold text-foreground">
          {title}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => move(1)} className="h-[44px] w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary">
          <SymbolView {...symbolProps("chevron.right", { android: "chevron_right" })} tintColor={c.primary} size={18} />
        </Pressable>
      </View>

      <View className="mx-margin mb-item overflow-hidden rounded-card bg-card">
        <View className="flex-row border-border" style={{ borderBottomWidth: hairline }}>
          {WEEKDAYS.map((d) => (
            <Text key={d} className="flex-1 py-[8px] text-center text-[13px] font-semibold text-muted-foreground">
              {d}
            </Text>
          ))}
        </View>
        {weeks.map((week, w) => (
          <View key={week[0]?.key ?? w} className="flex-row border-border" style={{ borderBottomWidth: w === weeks.length - 1 ? 0 : hairline }}>
            {week.map((d) => {
              const list = byDay.get(d.key) ?? [];
              const steps = stepDays[d.key];
              const isToday = d.key === today;
              const isSelected = d.key === selected;
              const spoken = [
                longDay(d.key),
                steps !== undefined ? `${steps.toLocaleString("en-IE")} steps` : null,
                ...list.map((e) => `${entryWorkout(e).name}, ${e.status}`),
              ].filter(Boolean);
              return (
                <Pressable
                  key={d.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={spoken.join(". ")}
                  onPress={() => {
                    tick();
                    setSelected(d.key);
                    setZoomed(true);
                  }}
                  className={cn("min-h-[78px] flex-1 items-center gap-[2px] px-[2px] py-[4px] active:bg-secondary", isSelected ? "bg-secondary" : "", d.inMonth ? "" : "opacity-40")}
                >
                  <View className={cn("h-[24px] w-[24px] items-center justify-center rounded-full", isToday ? "bg-primary" : "")}>
                    <Text className={cn("text-[13px] font-bold", isToday ? "text-primary-foreground" : "text-foreground")} style={{ fontVariant: ["tabular-nums"] }}>
                      {d.day}
                    </Text>
                  </View>
                  {/* The day's steps, from the step counter; solid once the daily goal is met. */}
                  {steps !== undefined ? (
                    <CellPill label={shortSteps(steps)} box={steps >= goal ? "bg-primary" : "bg-primary/15"} ink={steps >= goal ? "text-primary-foreground" : "text-primary"} />
                  ) : null}
                  {list.slice(0, 2).map((e) => {
                    const w2 = entryWorkout(e);
                    const done = e.status === "completed";
                    return <CellPill key={e.id} label={w2.tiny} box={done ? KIND[w2.kind].doneBox : KIND[w2.kind].box} ink={done ? KIND[w2.kind].doneInk : KIND[w2.kind].ink} struck={e.status === "skipped"} />;
                  })}
                  {list.length > 2 ? <Text className="text-[11px] font-semibold text-muted-foreground">+{list.length - 2}</Text> : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {selected !== today || page.month !== new Date().getMonth() || page.year !== new Date().getFullYear() ? (
        <View className="mx-margin mb-item items-center">
          <Button variant="ghost" onPress={goToday}>
            Back to today
          </Button>
        </View>
      ) : null}

      </View>
      )}

      {load.status === "failed" ? <MemberNote text="Your calendar could not be loaded." onRetry={fetchPage} /> : null}

      {zoomed ? (
      <View>
      {/* The chosen day, full size. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Back to ${title}`}
        onPress={() => {
          tick();
          setZoomed(false);
        }}
        className="mx-margin mb-stack min-h-[44px] flex-row items-center gap-inline self-start rounded-full bg-card pl-[10px] pr-[16px] active:bg-secondary"
      >
        <SymbolView {...symbolProps("chevron.left", { android: "chevron_left" })} tintColor={c.primary} size={18} />
        <Text className="text-[17px] font-semibold text-primary dark:text-foreground">{title}</Text>
      </Pressable>
      <View className="mx-margin mb-inset px-inset">
        {selected === today ? <Text className="text-[15px] font-semibold text-muted-foreground">Today</Text> : null}
        <Text accessibilityRole="header" className="text-[28px] font-extrabold text-foreground" style={{ lineHeight: 34 }}>
          {longDay(selected)}
        </Text>
      </View>
      <View className="mx-margin mb-item overflow-hidden rounded-card bg-card">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={daySteps !== undefined ? `${daySteps.toLocaleString("en-IE")} steps. Opens the step counter` : "Steps. Opens the step counter"}
          onPress={() => router.push("/plus/steps")}
          className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary"
        >
          <SymbolView {...symbolProps("figure.walk", { android: "directions_walk" })} tintColor={c.primary} size={20} />
          <Text className="flex-1 text-[17px] text-foreground">Steps</Text>
          <Text className="text-[17px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
            {daySteps !== undefined ? daySteps.toLocaleString("en-IE") : stepsOn === false ? "Turn on" : "None counted"}
          </Text>
          <SymbolView {...symbolProps("chevron.right", { android: "chevron_right" })} tintColor={c.mutedForeground} size={16} />
        </Pressable>
      </View>

      {load.status === "loading" && dayEntries.length === 0 ? (
        <View className="mx-margin mb-item gap-item rounded-card bg-card p-inset">
          <View className="h-[16px] w-1/2 rounded-full bg-muted" />
          <View className="h-[12px] w-3/4 rounded-full bg-muted" />
        </View>
      ) : null}

      {dayEntries.map((entry) => {
        const w = entryWorkout(entry);
        const done = entry.status === "completed";
        const skipped = entry.status === "skipped";
        const shown = open === entry.id;
        return (
          <View key={entry.id} className="mx-margin mb-item gap-item rounded-card bg-card p-inset">
            <View className="flex-row items-center gap-item">
              <View className={cn("rounded-full px-[10px] py-[4px]", KIND[w.kind].box)}>
                <Text className={cn("text-[13px] font-bold", KIND[w.kind].ink)}>{done ? "Completed" : skipped ? "Skipped" : "Planned"}</Text>
              </View>
              <Text className={cn("flex-1 text-[17px] font-bold text-foreground", skipped ? "line-through opacity-60" : "")} numberOfLines={2}>
                {w.name}
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${w.name}`} onPress={() => remove(entry)} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
                <SymbolView {...symbolProps("trash", { android: "delete" })} tintColor={c.mutedForeground} size={18} />
              </Pressable>
            </View>
            <View className="flex-row gap-stack">
              <Button
                variant={done ? "default" : "tinted"}
                className="flex-1 rounded-full"
                onPress={() => {
                  if (!done) success();
                  change(entry, { status: done ? "planned" : "completed" });
                }}
              >
                {done ? "Done" : "Mark done"}
              </Button>
              <Button variant={skipped ? "default" : "tinted"} className="flex-1 rounded-full" onPress={() => change(entry, { status: skipped ? "planned" : "skipped" })}>
                {skipped ? "Skipped" : "Skip"}
              </Button>
            </View>
            {w.exercises.length > 0 ? (
              <View>
                <Button variant="ghost" onPress={() => setOpen(shown ? null : entry.id)}>
                  {shown ? "Hide exercises" : `Show ${w.exercises.length} exercises`}
                </Button>
                {shown
                  ? w.exercises.map((ex, i) => (
                      <View key={ex.name + i} className="flex-row gap-item border-border py-[10px]" style={{ borderTopWidth: hairline }}>
                        <Text className="w-[22px] text-[15px] font-bold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                          {i + 1}
                        </Text>
                        <View className="flex-1 gap-inline">
                          <Text className="text-[15px] font-semibold text-foreground">{ex.name}</Text>
                          <Text className="text-[13px] text-muted-foreground">
                            {`${ex.sets} x ${ex.reps}${ex.rest ? `, rest ${ex.rest}` : ""}`}
                          </Text>
                          {ex.notes ? <Text className="text-[13px] italic text-muted-foreground">{ex.notes}</Text> : null}
                        </View>
                      </View>
                    ))
                  : null}
              </View>
            ) : null}
            <TextInput
              accessibilityLabel={`Notes for ${w.name}`}
              defaultValue={entry.notes}
              placeholder="Notes"
              placeholderTextColor={c.mutedForeground}
              multiline
              maxLength={1000}
              editable={!entry.id.startsWith("new-")}
              onEndEditing={(e) => {
                const notes = e.nativeEvent.text.trim();
                if (notes !== entry.notes) change(entry, { notes });
              }}
              className="min-h-[44px] rounded-[14px] bg-background px-[12px] py-[10px] text-[15px] text-foreground"
            />
          </View>
        );
      })}

      {/* The loaded workouts: one tap puts one on the chosen day. */}
      <Text accessibilityRole="header" className="mx-margin mb-item mt-item px-inset text-[15px] font-semibold text-muted-foreground">
        Add to this day
      </Text>
      <View className="mx-margin flex-row flex-wrap gap-stack">
        {WORKOUTS.map((w) => (
          <Pressable
            key={w.id}
            accessibilityRole="button"
            accessibilityLabel={`Add ${w.name}`}
            onPress={() => add(w.id)}
            className={cn("min-h-[44px] flex-row items-center gap-inline rounded-full px-[14px] active:opacity-70", KIND[w.kind].box)}
          >
            <SymbolView {...symbolProps("plus", { android: "add" })} tintColor={c.mutedForeground} size={14} />
            <Text className={cn("text-[15px] font-bold", KIND[w.kind].ink)}>{w.name}</Text>
          </Pressable>
        ))}
      </View>

      {/* Someone with nothing on the calendar yet gets somewhere to start. */}
      {showVideoIdeas(started, entries.length) ? (
        <View>
          <Text accessibilityRole="header" className="mx-margin mb-inline mt-group px-inset text-[15px] font-semibold text-muted-foreground">
            New to this? Try a video
          </Text>
          <Text className="mx-margin mb-item px-inset text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
            Each one opens a YouTube search, so you can pick a session you like.
          </Text>
          <View className="mx-margin flex-row flex-wrap gap-stack">
            {VIDEO_IDEAS.map((idea) => (
              <Pressable
                key={idea.id}
                accessibilityRole="link"
                accessibilityLabel={`${idea.label}. Opens YouTube`}
                onPress={() => {
                  tick();
                  void Linking.openURL(youtubeSearchUrl(idea.search)).catch(() => failed("YouTube could not be opened."));
                }}
                className="min-h-[44px] flex-row items-center gap-inline rounded-full border-border bg-card px-[14px] active:bg-secondary"
                style={{ borderWidth: hairline }}
              >
                <SymbolView {...symbolProps("play.circle")} tintColor={c.primary} size={18} />
                <Text className="text-[15px] font-bold text-foreground">{idea.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      </View>
      ) : null}
    </View>
  );
}

export default function TrainingCalendar() {
  return (
    <MemberScreen title="Training" label="Training Féilire, calendar" mark={<CalendarSignature />} lead="Plan your workouts and see what you did, with your steps for each day." back="Account">
      {() => <Calendar />}
    </MemberScreen>
  );
}
