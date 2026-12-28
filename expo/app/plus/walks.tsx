import { router, Stack, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LiveMap, type LiveMapHandle } from "@/components/LiveMap";
import { MemberScreen } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { countyShapes, LONG_WALKS, type LongWalk } from "@/lib/ireland";
import { READABLE_WIDTH } from "@/lib/layout";
import type { MapEvent, MapState } from "@/lib/live-map-page";
import { Location } from "@/lib/location";
import { symbolProps } from "@/lib/symbols";
import { hairline, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { areaText, distanceText, durationText } from "@/lib/walk-rule";
import { loadWalks, useWalks, type Walk } from "@/lib/walks";

const SHOWN = 5;
// A stop's name as a place on the map: "the Cliffs of Moher" is "Cliffs of Moher" there.
const plain = (name: string) => name.replace(/^the /, "");
const km = (m: number) => (m >= 10_000 ? `${Math.round(m / 1000).toLocaleString("en-IE")} km` : distanceText(m));
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" });

type Chosen = { kind: "county"; name: string } | { kind: "walk"; id: string } | { kind: "stop"; island: string; name: string } | { kind: "pin"; island: string } | null;

function Line({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View className="min-h-[48px] flex-row items-center justify-between gap-inset border-border" style={{ borderBottomWidth: last ? 0 : hairline }}>
      <Text className="text-[16px] text-foreground">{label}</Text>
      <Text className="flex-1 text-right text-[16px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}

function WalkRow({ walk, last, onPress }: { walk: Walk; last: boolean; onPress: () => void }) {
  const what = walk.isLoop ? `Loop, ${areaText(walk.areaM2)} claimed` : durationText(walk.durationS);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${day(walk.startedAt)}, ${walk.county}, ${distanceText(walk.distanceM)}, ${what}. Show on the map.`}
      onPress={onPress}
      className="min-h-[56px] flex-row items-center gap-item border-border py-stack active:bg-secondary"
      style={{ borderBottomWidth: last ? 0 : hairline }}
    >
      <View className="flex-1 gap-inline">
        <Text className="text-[16px] text-foreground">
          {day(walk.startedAt)}, {walk.county}
        </Text>
        <Text className="text-[14px] text-muted-foreground">{what}</Text>
      </View>
      <Text className="text-[16px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {distanceText(walk.distanceM)}
      </Text>
    </Pressable>
  );
}

function longWalkText(walk: LongWalk, distanceM: number) {
  const { next } = walk.progress(distanceM);
  const whole = Math.round(walk.lengthM / 1000).toLocaleString("en-IE");
  return next
    ? `${distanceText(distanceM)} of ${whole} km walked. Next stop ${next.name}, ${km(next.awayM)} on.`
    : `You have walked the length of ${walk.island}, all ${whole} km of it.`;
}
const ends = (walk: LongWalk) => `${walk.stops[0]!.name} to ${walk.stops[walk.stops.length - 1]!.name}`;

function RoundButton({ label, icon, onPress }: { label: string; icon: "map" | "scope" | "xmark"; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-[44px] w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.25)" }}
    >
      <SymbolView {...symbolProps(icon)} tintColor={c.primary} size={20} />
    </Pressable>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center gap-inline">
      <Text className="text-[20px] font-extrabold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-center text-[13px] text-muted-foreground">{label}</Text>
    </View>
  );
}

// What was tapped on the map, named at the top of the card with a way to put it away.
function CardHead({ title, sub, onClose }: { title: string; sub: string; onClose: () => void }) {
  return (
    <View className="flex-row items-start gap-item">
      <View className="flex-1 gap-inline">
        <Text accessibilityRole="header" className="text-[22px] font-extrabold text-foreground" style={{ lineHeight: 27 }}>
          {title}
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          {sub}
        </Text>
      </View>
      <RoundButton label="Close" icon="xmark" onPress={onClose} />
    </View>
  );
}

function Overview() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const { height } = useWindowDimensions();
  const { status, walks, totals } = useWalks();
  const map = useRef<LiveMapHandle>(null);
  const [chosen, setChosen] = useState<Chosen>(null);
  const [more, setMore] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [pad, setPad] = useState(0);
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );

  const distanceM = totals?.distanceM ?? 0;
  const state = useMemo<MapState>(
    () => ({
      scheme,
      walked: totals?.counties ?? [],
      routes: LONG_WALKS.map((w) => ({
        island: w.island,
        ...w.drawing(distanceM),
        stops: w.stops.map((s, i) => ({ name: plain(s.name), lng: s.lng, lat: s.lat, end: i === 0 || i === w.stops.length - 1 })),
      })),
      walks: walks.map((w) => ({ id: w.id, loop: w.isLoop, path: w.path })),
      pad,
    }),
    [scheme, totals, distanceM, walks, pad],
  );

  const close = () => {
    setChosen(null);
    map.current?.send({ type: "select", county: null, fit: false });
  };
  const onEvent = (e: MapEvent) => {
    setNote(null);
    if (e.type === "county") setChosen({ kind: "county", name: e.name });
    else if (e.type === "walk") setChosen({ kind: "walk", id: e.id });
    else if (e.type === "stop") setChosen({ kind: "stop", island: e.island, name: e.name });
    else if (e.type === "pin") setChosen({ kind: "pin", island: e.island });
    else if (e.type === "clear") setChosen(null);
    if (e.type !== "ready") setMore(false);
  };
  const showWalk = (walk: Walk) => {
    setMore(false);
    setChosen({ kind: "walk", id: walk.id });
    map.current?.send({ type: "select", county: null, fit: false });
    map.current?.send({ type: "walk", id: walk.id });
  };
  const findMe = async () => {
    setNote(null);
    try {
      if (!Location) return setNote("Finding where you are needs the newest version of the phone app.");
      const asked = await Location.requestForegroundPermissionsAsync();
      if (!asked.granted) return setNote("Sláinte is not allowed to see where you are. You can turn that on in the phone's settings.");
      const here = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      map.current?.send({ type: "locate", lng: here.coords.longitude, lat: here.coords.latitude });
    } catch {
      setNote("Your position could not be found just now.");
    }
  };

  const lands = countyShapes();
  const irish = new Set(lands.filter((s) => s.land === "Ireland").map((s) => s.name));
  const inIreland = (totals?.counties ?? []).filter((n) => irish.has(n)).length;
  // Sums for one county are only shown when every walk is on the phone, so a long history never shows a short total.
  const whole = !!totals && totals.walks <= walks.length;
  const start = (
    <Button className="min-h-[52px] rounded-full" onPress={() => router.push("/plus/walk-record")}>
      Start a walk
    </Button>
  );

  let card: ReactNode;
  if (chosen?.kind === "county") {
    const here = walks.filter((w) => w.county === chosen.name);
    const loops = here.filter((w) => w.isLoop);
    const land = lands.find((s) => s.name === chosen.name)?.land ?? "";
    const walked = totals?.counties.includes(chosen.name) ?? false;
    card = (
      <>
        <CardHead
          title={chosen.name}
          sub={
            walked
              ? whole && here.length
                ? `${land}. ${here.length} ${here.length === 1 ? "walk" : "walks"}, ${distanceText(here.reduce((sum, w) => sum + w.distanceM, 0))}${loops.length ? `, ${areaText(loops.reduce((sum, w) => sum + w.areaM2, 0))} claimed` : ""}.`
                : `${land}. You have walked here.`
              : `${land}. You have not walked here yet.`
          }
          onClose={close}
        />
        {here.length ? <View>{here.slice(0, 3).map((w, i, all) => <WalkRow key={w.id} walk={w} last={i === all.length - 1} onPress={() => showWalk(w)} />)}</View> : null}
        {start}
      </>
    );
  } else if (chosen?.kind === "walk") {
    const walk = walks.find((w) => w.id === chosen.id);
    card = walk ? (
      <>
        <CardHead
          title={`${day(walk.startedAt)}, ${walk.county}`}
          sub={`${distanceText(walk.distanceM)} in ${durationText(walk.durationS)}${walk.isLoop ? `. Loop closed, ${areaText(walk.areaM2)} claimed` : ""}.`}
          onClose={close}
        />
        <Button className="min-h-[52px] rounded-full" onPress={() => router.push({ pathname: "/plus/walk/[id]", params: { id: walk.id } })}>
          Open this walk
        </Button>
      </>
    ) : (
      <CardHead title="That walk is gone" sub="It is no longer saved to your account." onClose={close} />
    );
  } else if (chosen?.kind === "stop" || chosen?.kind === "pin") {
    const walk = LONG_WALKS.find((w) => w.island === chosen.island) ?? LONG_WALKS[0]!;
    const stop = chosen.kind === "stop" ? walk.stops.find((s) => plain(s.name) === chosen.name) : undefined;
    const away = stop ? stop.atM - distanceM : 0;
    card = (
      <>
        <CardHead
          title={stop ? plain(stop.name) : ends(walk)}
          sub={
            stop
              ? `${km(stop.atM)} along ${ends(walk)}. ${away > 0 ? `${km(away)} to go.` : stop.atM === 0 ? "This is where the walk begins." : "You have passed it."}`
              : `The gold pin is how far your walks add up to. ${longWalkText(walk, distanceM)}`
          }
          onClose={close}
        />
        {start}
      </>
    );
  } else if (status === "failed" || (status === "ready" && !totals)) {
    card = (
      <>
        <Text className="text-center text-[16px] text-muted-foreground">Your walks could not be loaded.</Text>
        <Button variant="tinted" onPress={loadWalks}>
          Try again
        </Button>
        {start}
      </>
    );
  } else if (!totals) {
    card = (
      <>
        <View className="h-[20px] w-1/2 self-center rounded-full bg-muted" />
        <View className="h-[14px] w-3/4 self-center rounded-full bg-muted" />
        {start}
      </>
    );
  } else {
    const recent = walks.slice(0, SHOWN);
    card = (
      <>
        <View className="flex-row gap-stack">
          <Figure value={distanceText(totals.distanceM)} label="walked" />
          <Figure value={totals.loops.toLocaleString("en-IE")} label={totals.loops === 1 ? "loop closed" : "loops closed"} />
          <Figure value={`${totals.counties.length} of ${lands.length}`} label="counties" />
        </View>
        {start}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: more }}
          onPress={() => setMore(!more)}
          className="min-h-[44px] flex-row items-center justify-center gap-stack rounded-full active:bg-secondary"
        >
          <Text className="text-[15px] font-semibold text-primary">{more ? "Hide your walks" : "Your walks and long routes"}</Text>
          <SymbolView {...symbolProps(more ? "chevron.down" : "chevron.up")} tintColor={c.primary} size={14} />
        </Pressable>
        {more ? (
          <ScrollView style={{ maxHeight: Math.round(height * 0.36) }} contentContainerStyle={{ gap: 16, paddingBottom: 4 }}>
            {LONG_WALKS.map((w) => (
              <View key={w.island} className="gap-inline">
                <Text className="text-[16px] font-bold text-foreground">{ends(w)}</Text>
                <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
                  {longWalkText(w, totals.distanceM)}
                </Text>
              </View>
            ))}
            <View>
              <Line label="Ground claimed" value={areaText(totals.areaM2)} />
              <Line label="Counties in Ireland" value={`${inIreland} of ${irish.size}`} />
              <Line label="Counties in Britain" value={`${totals.counties.length - inIreland} of ${lands.length - irish.size}`} last />
            </View>
            {recent.length ? (
              <View>
                <Text accessibilityRole="header" className="text-[14px] font-semibold text-muted-foreground">
                  Latest walks
                </Text>
                {recent.map((w, i) => (
                  <WalkRow key={w.id} walk={w} last={i === recent.length - 1} onPress={() => showWalk(w)} />
                ))}
              </View>
            ) : (
              <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
                Walk a loop that ends within 200 m of where you started and the ground inside it is yours on the map.
              </Text>
            )}
            <Text className="text-[12px] text-muted-foreground" style={{ lineHeight: 17 }}>
              Street map from OpenFreeMap and OpenStreetMap contributors. County outlines from the Office for National Statistics and OSNI open data, under the Open Government Licence v3.0, and the Click That Hood project. Contains OS data © Crown copyright and database right 2023.
            </Text>
          </ScrollView>
        ) : null}
      </>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Walk map",
          headerBackTitle: "Account",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <LiveMap ref={map} state={state} label="A live map of Ireland and Britain with your walks on it." onEvent={onEvent} />
      <View className="absolute right-0 gap-stack" style={{ top: 12, right: 12 + insets.right }}>
        <RoundButton label="Show the whole map" icon="map" onPress={() => { setChosen(null); map.current?.send({ type: "home" }); }} />
        <RoundButton label="Show where I am" icon="scope" onPress={() => void findMe()} />
      </View>
      <View className="absolute left-0 right-0 items-center" style={{ bottom: insets.bottom + 12, paddingHorizontal: 12 }} pointerEvents="box-none">
        <View
          className="w-full gap-item rounded-[28px] bg-card p-inset"
          style={{ maxWidth: READABLE_WIDTH, boxShadow: "0 6px 24px rgba(0,0,0,0.28)" }}
          onLayout={(e) => setPad(Math.round(Math.min(e.nativeEvent.layout.height, height * 0.4)) + 12)}
        >
          {note ? (
            <Text accessibilityLiveRegion="polite" className="text-center text-[14px] text-muted-foreground" style={{ lineHeight: 20 }}>
              {note}
            </Text>
          ) : null}
          {card}
        </View>
      </View>
    </View>
  );
}

// The walk map's front page: a live map of both islands, what the walks add up to, and the way into a new walk.
export default function WalksScreen() {
  const { membership } = useAccount();
  if (membership?.isMember && membership.walkMap) return <Overview />;
  return (
    <MemberScreen title="Walk map" lead="Your walks, across Ireland and Britain." back="Account">
      {() => (
        <View className="items-center px-margin">
          <Text className="text-center text-[17px] text-muted-foreground">The walk map is not open yet.</Text>
        </View>
      )}
    </MemberScreen>
  );
}
