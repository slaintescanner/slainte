import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, Text, useWindowDimensions, View } from "react-native";

import { LiveMap, type LiveMapHandle } from "@/components/LiveMap";
import { Input } from "@/components/ui/Input";
import { CARD, HEADING, MapButton, Segmented, Stat, StatRow, WalkTop, WhenOpen } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { findPlace, type FindPlaceOutput } from "@/lib/api.gen";
import { countyShapes } from "@/lib/ireland";
import { READABLE_WIDTH } from "@/lib/layout";
import type { MapEvent, MapState } from "@/lib/live-map-page";
import { Location } from "@/lib/location";
import { symbolProps } from "@/lib/symbols";
import { hairline, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { dayText, kmText, walkTitle } from "@/lib/walk-format";
import { loadWalks, useWalks } from "@/lib/walks";

type Region = "ireland" | "britain";
type Chosen = { kind: "county"; name: string } | { kind: "walk"; id: string } | null;
type Found = FindPlaceOutput["places"][number];
const REGIONS = [
  { value: "ireland", label: "Ireland" },
  { value: "britain", label: "Great Britain" },
] as const;

// The whole of Ireland, or Great Britain, down to a street: counties visited, ground explored and every recorded route.
export default function WalkMaps() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const clearance = useWalkBarClearance();
  const { height } = useWindowDimensions();
  const { walks, summary, more } = useWalks();
  const map = useRef<LiveMapHandle>(null);
  const [region, setRegion] = useState<Region>("ireland");
  const [counties, setCounties] = useState(true);
  const [chosen, setChosen] = useState<Chosen>(null);
  const [routes, setRoutes] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [pad, setPad] = useState(0);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Found[] | "searching" | "failed" | null>(null);
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );

  const lands = useMemo(() => countyShapes(), []);
  const inRegion = useMemo(() => new Set(lands.filter((s) => (s.land === "Ireland") === (region === "ireland")).map((s) => s.name)), [lands, region]);
  const visited = summary?.totals.counties ?? [];

  // A typed place is looked for once the typing stops; a county's own name answers at once.
  const text = query.trim();
  useEffect(() => {
    if (text.length < 2) return setFound(null);
    setFound("searching");
    let on = true;
    const id = setTimeout(() => {
      findPlace({ q: text })
        .then((r) => on && setFound(r.ok ? r.places : "failed"))
        .catch(() => on && setFound("failed"));
    }, 450);
    return () => {
      on = false;
      clearTimeout(id);
    };
  }, [text]);
  const countyHits = text.length >= 2 ? lands.filter((s) => s.name.toLowerCase().startsWith(text.toLowerCase())).slice(0, 3) : [];

  const state = useMemo<MapState>(
    () => ({ scheme, walked: visited, walks: walks.map((w) => ({ id: w.id, loop: w.isLoop, path: w.path })), pad, region, counties }),
    [scheme, visited, walks, pad, region, counties],
  );

  const close = () => {
    setChosen(null);
    setRoutes(false);
    map.current?.send({ type: "select", county: null, fit: false });
  };
  const onEvent = (e: MapEvent) => {
    setNote(null);
    if (e.type === "county") setChosen({ kind: "county", name: e.name });
    else if (e.type === "walk") setChosen({ kind: "walk", id: e.id });
    else if (e.type === "clear") setChosen(null);
    if (e.type === "county" || e.type === "walk" || e.type === "clear") setRoutes(false);
  };
  const endSearch = () => {
    Keyboard.dismiss();
    setQuery("");
    setFound(null);
  };
  const goCounty = (name: string, land: string) => {
    endSearch();
    setRegion(land === "Ireland" ? "ireland" : "britain");
    setChosen({ kind: "county", name });
    setRoutes(false);
    // The island changes first, then the county is framed.
    setTimeout(() => map.current?.send({ type: "select", county: name, fit: true }), 60);
  };
  const goPlace = (p: Found) => {
    endSearch();
    setChosen(null);
    map.current?.send({ type: "go", lng: p.lng, lat: p.lat, zoom: 13.5 });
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

  const head = (title: string, sub: string) => (
    <View className="flex-row items-start gap-item">
      <View className="flex-1">
        <Text accessibilityRole="header" numberOfLines={1} className={cn("text-[22px] font-extrabold", HEADING)}>
          {title}
        </Text>
        <Text className="text-[15px] text-muted-foreground">{sub}</Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
        <SymbolView {...symbolProps("xmark")} tintColor={c.foreground} size={16} />
      </Pressable>
    </View>
  );

  let card: ReactNode;
  if (chosen?.kind === "county") {
    const here = walks.filter((w) => w.county === chosen.name);
    const land = lands.find((s) => s.name === chosen.name)?.land ?? "";
    card = (
      <>
        {head(chosen.name, land === "Ireland" ? `County ${chosen.name}` : land)}
        {here.length ? (
          <>
            <StatRow>
              {[
                <Stat key="w" value={`${here.length} ${here.length === 1 ? "walk" : "walks"}`} label={more ? "of those loaded" : "recorded here"} />,
                <Stat key="e" value={kmText(here.reduce((sum, w) => sum + w.newGroundM, 0))} label="explored" />,
              ]}
            </StatRow>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: routes }} onPress={() => setRoutes(!routes)} className="min-h-[44px] flex-row items-center justify-between active:opacity-60">
              <Text className="text-[16px] font-semibold text-muted-foreground">{routes ? "Hide routes" : "View routes"}</Text>
              <SymbolView {...symbolProps(routes ? "chevron.down" : "chevron.right")} tintColor={c.mutedForeground} size={14} />
            </Pressable>
            {routes
              ? here.slice(0, 4).map((w) => (
                  <Pressable
                    key={w.id}
                    accessibilityRole="button"
                    onPress={() => router.push({ pathname: "/walk/route/[id]", params: { id: w.id } })}
                    className="min-h-[48px] flex-row items-center justify-between gap-item border-border active:opacity-60"
                    style={{ borderTopWidth: hairline }}
                  >
                    <Text numberOfLines={1} className="flex-1 text-[16px] text-foreground">
                      {walkTitle(w)}
                    </Text>
                    <Text className="text-[15px] text-muted-foreground">{kmText(w.distanceM)}</Text>
                  </Pressable>
                ))
              : null}
          </>
        ) : (
          <Text className="text-[16px] text-muted-foreground">{visited.includes(chosen.name) && more ? "You have walked here." : "You have not recorded a walk here yet."}</Text>
        )}
      </>
    );
  } else if (chosen?.kind === "walk") {
    const walk = walks.find((w) => w.id === chosen.id);
    card = walk ? (
      <>
        {head(walkTitle(walk), `${dayText(walk.startedAt)}, ${kmText(walk.distanceM)}`)}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: "/walk/route/[id]", params: { id: walk.id } })}
          className="min-h-[44px] flex-row items-center justify-between active:opacity-60"
        >
          <Text className={cn("text-[16px] font-bold", HEADING)}>Open this route</Text>
          <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={14} />
        </Pressable>
      </>
    ) : (
      head("That walk is gone", "It is no longer saved to your account.")
    );
  } else {
    card = (
      <>
        <Text accessibilityRole="header" className={cn("text-[20px] font-extrabold", HEADING)}>
          Your exploration
        </Text>
        <StatRow>
          {[
            <Stat key="c" testID="counties-visited" size={28} value={`${visited.filter((n) => inRegion.has(n)).length} / ${inRegion.size}`} label="Counties visited" />,
            <Stat key="e" size={28} value={summary ? kmText(summary.totals.uniqueM) : "–"} label="Explored" />,
          ]}
        </StatRow>
        <Text className="text-[14px] text-muted-foreground">Tap a county to explore</Text>
      </>
    );
  }

  const results = text.length >= 2;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <WalkTop title="Maps" />
        <View className="gap-stack px-margin pb-stack">
          <View className="flex-row items-center rounded-[14px] bg-card pl-item" style={{ borderWidth: hairline, borderColor: c.border }}>
            <SymbolView {...symbolProps("magnifyingglass")} tintColor={c.mutedForeground} size={18} />
            <Input
              accessibilityLabel="Search a place"
              value={query}
              onChangeText={setQuery}
              placeholder="Search a place"
              returnKeyType="search"
              autoCorrect={false}
              className="flex-1 bg-transparent"
            />
            {query ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={endSearch} className="h-[44px] w-[44px] items-center justify-center active:opacity-60">
                <SymbolView {...symbolProps("xmark")} tintColor={c.mutedForeground} size={14} />
              </Pressable>
            ) : null}
          </View>
          {results ? null : <Segmented label="Which island" options={REGIONS} value={region} onChange={(r) => { setChosen(null); setRegion(r); }} />}
        </View>
        <View className="flex-1">
          <WhenOpen>
            <LiveMap ref={map} state={state} label={`A map of ${region === "ireland" ? "Ireland" : "Great Britain"} with your walks on it.`} onEvent={onEvent} />
          </WhenOpen>
          {results ? (
            <View className="absolute left-0 right-0 top-0 px-margin">
              <View className={cn(CARD, "px-inset")} style={{ boxShadow: "0 6px 24px rgba(0,0,0,0.2)" }}>
                {countyHits.map((s) => (
                  <Pressable key={s.name} accessibilityRole="button" onPress={() => goCounty(s.name, s.land)} className="min-h-[52px] justify-center border-border active:opacity-60" style={{ borderBottomWidth: hairline }}>
                    <Text className="text-[17px] text-foreground">{s.name}</Text>
                    <Text className="text-[13px] text-muted-foreground">{s.land === "Ireland" ? "County, Ireland" : `County, ${s.land}`}</Text>
                  </Pressable>
                ))}
                {found === "searching" ? (
                  <Text className="py-item text-[15px] text-muted-foreground">Searching</Text>
                ) : found === "failed" ? (
                  <Text className="py-item text-[15px] text-muted-foreground">Places could not be searched just now.</Text>
                ) : found && !found.length && !countyHits.length ? (
                  <Text className="py-item text-[15px] text-muted-foreground">No place found by that name.</Text>
                ) : Array.isArray(found) ? (
                  found.map((p, i) => (
                    <Pressable key={`${p.lat},${p.lng}`} accessibilityRole="button" onPress={() => goPlace(p)} className="min-h-[52px] justify-center border-border active:opacity-60" style={{ borderBottomWidth: i === found.length - 1 ? 0 : hairline }}>
                      <Text numberOfLines={1} className="text-[17px] text-foreground">{p.name}</Text>
                      {p.detail ? <Text numberOfLines={1} className="text-[13px] text-muted-foreground">{p.detail}</Text> : null}
                    </Pressable>
                  ))
                ) : null}
              </View>
            </View>
          ) : (
            <>
              <View className="absolute right-0 gap-stack p-item" style={{ top: 0 }}>
                <MapButton label={counties ? "Hide county shading" : "Show county shading"} icon={{ sf: "square.3.layers.3d", android: "layers" }} on={counties} onPress={() => setCounties(!counties)} />
                <MapButton label="Show where I am" icon={{ sf: "location" }} onPress={() => void findMe()} />
              </View>
              <View className="absolute left-0 right-0 items-center px-item" style={{ bottom: clearance }} pointerEvents="box-none">
                <View
                  className={cn(CARD, "w-full gap-stack p-inset")}
                  style={{ maxWidth: READABLE_WIDTH, boxShadow: "0 6px 24px rgba(0,0,0,0.2)" }}
                  onLayout={(e) => setPad(Math.round(Math.min(e.nativeEvent.layout.height, height * 0.4)) + clearance)}
                >
                  {note ? <Text accessibilityLiveRegion="polite" className="text-[14px] text-muted-foreground">{note}</Text> : null}
                  {card}
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
