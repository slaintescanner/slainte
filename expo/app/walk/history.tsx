import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, SectionList, Text, useWindowDimensions, View } from "react-native";

import { LiveMap } from "@/components/LiveMap";
import { RouteThumb } from "@/components/walk/drawings";
import { CARD, HEADING, Note, Segmented, Skeleton, Stat, StatRow, SubHeader, WhenOpen } from "@/components/walk/parts";
import { WalkRow } from "@/components/walk/WalkRow";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { listWalkPhotos, type ListWalkPhotosOutput } from "@/lib/api.gen";
import { countyShapes } from "@/lib/ireland";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import type { MapEvent, MapState } from "@/lib/live-map-page";
import { symbolProps } from "@/lib/symbols";
import { hairline, useAppColorScheme, useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { dayKey, dayText, kmText, monthKey, monthText } from "@/lib/walk-format";
import { loadWalks, useWalks, type Walk } from "@/lib/walks";

type View4 = "list" | "calendar" | "media" | "map";
const VIEWS = [
  { value: "list", label: "List" },
  { value: "calendar", label: "Calendar" },
  { value: "media", label: "Media" },
  { value: "map", label: "Map" },
] as const;
const walksText = (n: number) => `${n} ${n === 1 ? "walk" : "walks"}`;
const sum = (walks: readonly Walk[]) => walks.reduce((m, w) => m + w.distanceM, 0);

function HistoryList({ walks, more }: { walks: Walk[]; more: boolean }) {
  const clearance = useWalkBarClearance();
  const sections = useMemo(() => {
    const out: { key: string; title: string; data: Walk[] }[] = [];
    for (const w of walks) {
      const key = monthKey(w.startedAt);
      const last = out[out.length - 1];
      if (last?.key === key) last.data.push(w);
      else {
        const d = new Date(w.startedAt);
        out.push({ key, title: monthText(d.getFullYear(), d.getMonth()), data: [w] });
      }
    }
    return out;
  }, [walks]);
  return (
    <SectionList
      sections={sections}
      keyExtractor={(w) => w.id}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: clearance }}
      renderSectionHeader={({ section }) => (
        <View className="flex-row items-baseline justify-between pb-stack pt-inset">
          <Text accessibilityRole="header" className={cn("text-[20px] font-extrabold", HEADING)}>
            {section.title}
          </Text>
          <Text className="text-[15px] text-muted-foreground">
            {kmText(sum(section.data))}, {walksText(section.data.length)}
          </Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View className="pb-stack">
          <WalkRow walk={item} />
        </View>
      )}
      ListEmptyComponent={<Note text="Your saved walks will be listed here." action="Start a walk" onPress={() => router.push("/walk/record")} />}
      ListFooterComponent={more ? <Text className="py-inset text-center text-[14px] text-muted-foreground">Older walks are kept on your account and are not listed here yet.</Text> : undefined}
    />
  );
}

function HistoryCalendar({ walks }: { walks: Walk[] }) {
  const c = useThemeColors();
  const clearance = useWalkBarClearance();
  const { width } = useWindowDimensions();
  const now = new Date();
  const [month, setMonth] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [picked, setPicked] = useState<string>(dayKey(now));
  const byDay = useMemo(() => {
    const map = new Map<string, Walk[]>();
    for (const w of walks) {
      const k = dayKey(w.startedAt);
      map.set(k, [...(map.get(k) ?? []), w]);
    }
    return map;
  }, [walks]);
  const key = `${month.y}-${String(month.m + 1).padStart(2, "0")}`;
  const inMonth = walks.filter((w) => monthKey(w.startedAt) === key);
  const lead = (new Date(month.y, month.m, 1).getDay() + 6) % 7;
  const days = new Date(month.y, month.m + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, i) => (i < lead || i >= lead + days ? null : i - lead + 1));
  // The grid sits inside the card's hairline edge, so seven cells must come in just under its width.
  const cell = Math.floor((Math.min(width, READABLE_WIDTH) - 42) / 7);
  const step = (by: number) => {
    const d = new Date(month.y, month.m + by, 1);
    setMonth({ y: d.getFullYear(), m: d.getMonth() });
  };
  const future = month.y > now.getFullYear() || (month.y === now.getFullYear() && month.m >= now.getMonth());
  const chosen = byDay.get(picked) ?? [];
  const active = new Set(inMonth.map((w) => dayKey(w.startedAt))).size;

  return (
    <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: clearance, gap: 12 }}>
      <View className="flex-row items-center justify-between pt-stack">
        <Pressable accessibilityRole="button" accessibilityLabel="Earlier month" onPress={() => step(-1)} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
          <SymbolView {...symbolProps("chevron.left")} tintColor={c.foreground} size={18} />
        </Pressable>
        <View className="items-center">
          <Text accessibilityRole="header" className={cn("text-[22px] font-extrabold", HEADING)}>
            {monthText(month.y, month.m)}
          </Text>
          <Text className="text-[15px] text-muted-foreground">
            {kmText(sum(inMonth))}, {walksText(inMonth.length)}
          </Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Later month" disabled={future} onPress={() => step(1)} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary" style={{ opacity: future ? 0.3 : 1 }}>
          <SymbolView {...symbolProps("chevron.right")} tintColor={c.foreground} size={18} />
        </Pressable>
      </View>
      <View className={cn(CARD, "overflow-hidden")} style={{ borderWidth: hairline, borderColor: c.border }}>
        <View className="flex-row">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <Text key={i} className="py-stack text-center text-[13px] text-muted-foreground" style={{ width: cell }}>
              {d}
            </Text>
          ))}
        </View>
        <View className="flex-row flex-wrap">
          {cells.map((day, i) => {
            if (day === null) return <View key={i} style={{ width: cell, height: cell + 8 }} />;
            const k = `${key}-${String(day).padStart(2, "0")}`;
            const here = byDay.get(k) ?? [];
            const on = k === picked;
            const first = here[0];
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={`${day} ${monthText(month.y, month.m)}, ${here.length ? walksText(here.length) : "no walks"}`}
                accessibilityState={{ selected: on }}
                onPress={() => setPicked(k)}
                className="items-center active:opacity-60"
                style={{ width: cell, height: cell + 8, borderTopWidth: hairline, borderColor: c.border, paddingTop: 2 }}
              >
                <Text className="text-[13px]" style={{ color: on ? c.foreground : c.mutedForeground, fontWeight: on || first ? "700" : "400" }}>
                  {day}
                </Text>
                {first ? <RouteThumb path={first.path} loop={first.isLoop} width={cell - 8} height={cell - 16} radius={8} /> : null}
                {on ? <View className="absolute inset-[1px] rounded-[10px]" style={{ borderWidth: 2, borderColor: walkColors.accent }} pointerEvents="none" /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
      {chosen.length ? (
        <>
          <Text accessibilityRole="header" className={cn("pt-stack text-[20px] font-extrabold", HEADING)}>
            {new Date(chosen[0]!.startedAt).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" })}
          </Text>
          {chosen.map((w) => (
            <WalkRow key={w.id} walk={w} />
          ))}
        </>
      ) : null}
      <View className="items-center pt-stack">
        <View className="rounded-full bg-secondary px-inset py-stack">
          <Text className="text-[15px] font-semibold text-foreground">
            {active} active {active === 1 ? "day" : "days"} this month
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

type Photo = ListWalkPhotosOutput["photos"][number];

function HistoryMedia() {
  const clearance = useWalkBarClearance();
  const { width } = useWindowDimensions();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    listWalkPhotos({})
      .then((r) => setPhotos(r.photos))
      .catch(() => setFailed(true));
  }, []);
  useFocusEffect(load);
  const size = Math.floor((Math.min(width, READABLE_WIDTH) - 40 - 16) / 3);
  if (failed && !photos) return <Note text="Your photos could not be loaded." action="Try again" onPress={load} />;
  if (!photos) return <Skeleton rows={2} />;
  return (
    <FlatList
      data={photos}
      keyExtractor={(p) => p.id}
      numColumns={3}
      columnWrapperStyle={{ gap: 8 }}
      contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 12, paddingBottom: clearance, gap: 12 }}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Photo from ${item.place ?? "a walk"}, ${dayText(item.takenAt)}. Opens the walk.`}
          onPress={() => router.push({ pathname: "/walk/detail/[id]", params: { id: item.walkId } })}
          className="gap-inline active:opacity-70"
          style={{ width: size }}
        >
          <Image source={{ uri: item.url }} style={{ width: size, height: size, borderRadius: 12 }} contentFit="cover" accessible={false} />
          <Text numberOfLines={1} className="text-center text-[13px] text-muted-foreground">
            {item.place ? `${item.place}, ${dayText(item.takenAt)}` : dayText(item.takenAt)}
          </Text>
        </Pressable>
      )}
      ListEmptyComponent={<Note text="Photos you add to a walk will be gathered here." />}
      ListFooterComponent={photos.length ? <Text className="pt-stack text-center text-[14px] text-muted-foreground">Tap a photo to see the walk</Text> : undefined}
    />
  );
}

type Span = "week" | "month" | "year" | "all";
const SPANS = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
  { value: "all", label: "All time" },
] as const;

function HistoryMap({ walks, more }: { walks: Walk[]; more: boolean }) {
  const scheme = useAppColorScheme();
  const clearance = useWalkBarClearance();
  const { summary } = useWalks();
  const [span, setSpan] = useState<Span>("all");
  const [open, setOpen] = useState<string | null>(null);
  const shown = useMemo(() => {
    if (span === "all") return walks;
    const now = new Date();
    const from =
      span === "week"
        ? new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7))
        : span === "month"
          ? new Date(now.getFullYear(), now.getMonth(), 1)
          : new Date(now.getFullYear(), 0, 1);
    return walks.filter((w) => new Date(w.startedAt) >= from);
  }, [walks, span]);
  const irish = useMemo(() => new Set(countyShapes().filter((s) => s.land === "Ireland").map((s) => s.name)), []);
  const counties = new Set(shown.map((w) => w.county).filter((n): n is string => !!n));
  const frame = shown.length + SPANS.findIndex((s) => s.value === span) * 100_000;
  const state = useMemo<MapState>(
    () => ({
      scheme,
      walked: [...counties],
      walks: shown.map((w) => ({ id: w.id, loop: w.isLoop, path: w.path })),
      pad: 150 + clearance,
      // Framing every route shown needs them as one drawing; the saved-walk layer above still takes the taps.
      ...(shown.length ? { live: [], frame } : {}),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scheme, shown, clearance, frame],
  );
  useEffect(() => setOpen(null), [span]);
  const onEvent = (e: MapEvent) => {
    if (e.type === "walk") setOpen(e.id);
    else if (e.type === "clear" || e.type === "county") setOpen(null);
  };
  const walk = open ? shown.find((w) => w.id === open) : undefined;
  const unique = span === "all" && !more && summary ? summary.totals.uniqueM : shown.reduce((m, w) => m + w.newGroundM, 0);

  return (
    <View className="flex-1">
      <View className="px-margin pb-stack pt-stack">
        <Segmented label="How far back" options={SPANS} value={span} onChange={setSpan} />
      </View>
      <View className="flex-1">
        <WhenOpen>
          <LiveMap state={state} label="A map of every walk in this stretch of time." onEvent={onEvent} />
        </WhenOpen>
        <View className="absolute left-0 right-0 items-center px-item" style={{ bottom: clearance }} pointerEvents="box-none">
          <View className={cn(CARD, "w-full gap-stack p-inset")} style={{ maxWidth: READABLE_WIDTH, boxShadow: "0 6px 24px rgba(0,0,0,0.2)" }}>
            {walk ? (
              <WalkRow walk={walk} />
            ) : (
              <>
                <Text accessibilityRole="header" className={cn("text-[20px] font-extrabold", HEADING)}>
                  Your explored map
                </Text>
                <StatRow>
                  {[
                    <Stat key="u" value={kmText(unique)} label={span === "all" ? "Unique distance" : "New ground"} />,
                    <Stat key="w" value={String(shown.length)} label="Walks" />,
                    <Stat key="c" value={`${[...counties].filter((n) => irish.has(n)).length} / ${irish.size}`} label="Irish counties" />,
                  ]}
                </StatRow>
                <Text className="text-[13px] italic text-muted-foreground">{shown.length ? "Tap a route to see your walk" : "No walks in this stretch of time."}</Text>
              </>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

// Every saved walk, four ways: a list by month, a calendar, the photos, and all of them on one map.
export default function WalkHistory() {
  const { status, walks, more } = useWalks();
  const [view, setView] = useState<View4>("list");
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );
  return (
    <View className="flex-1 bg-background">
      <SubHeader title="My walk history" />
      <View className="px-margin pb-inline">
        <Segmented label="How to show your walks" options={VIEWS} value={view} onChange={setView} />
      </View>
      {status === "failed" && !walks.length ? (
        <Note text="Your walks could not be loaded." action="Try again" onPress={loadWalks} />
      ) : status === "loading" && !walks.length && view !== "media" ? (
        <View className="pt-inset">
          <Skeleton />
        </View>
      ) : view === "list" ? (
        <HistoryList walks={walks} more={more} />
      ) : view === "calendar" ? (
        <HistoryCalendar walks={walks} />
      ) : view === "media" ? (
        <HistoryMedia />
      ) : (
        <HistoryMap walks={walks} more={more} />
      )}
    </View>
  );
}
