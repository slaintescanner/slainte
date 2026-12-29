import { Image } from "expo-image";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Share, Text, View } from "react-native";

import { LiveMap } from "@/components/LiveMap";
import { Input } from "@/components/ui/Input";
import { IrishWordSheet } from "@/components/walk/IrishWordSheet";
import { AccentButton, CARD, cardEdge, HEADING, MapButton, OutlineButton, Stat, StatRow, StatusPill, SubHeader, WhenOpen } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { WalkMap } from "@/components/walk/WalkMap";
import { addWalkPhoto } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { countyAt } from "@/lib/ireland";
import { readable, READABLE_WIDTH } from "@/lib/layout";
import type { MapState } from "@/lib/live-map-page";
import { symbolProps } from "@/lib/symbols";
import { useAppColorScheme, useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { defaultTitle, kmText, minutesText, paceText, walkTitle } from "@/lib/walk-format";
import { placeName, useHere } from "@/lib/walk-here";
import { MAX_WALK_PHOTOS, type PickedPhoto, pickWalkPhotos, walkPhotosAvailable } from "@/lib/walk-photos";
import { COUNTY_NAMES, distanceText, durationText, elevationGain, MIN_WALK_M, walkFigures } from "@/lib/walk-rule";
import { discardWalk, finishWalk, movingSeconds, pauseWalk, resumeWalk, saveFinishedWalk, startWalk, stretchPaths, useWalkSession } from "@/lib/walk-session";
import { loadWalks, rememberWalk, useWalks, type Walk } from "@/lib/walks";

type Done = { kind: "saved"; walk: Walk; note: string | null } | { kind: "queued"; photos: number };

function Panel({ title, body, action, onPress }: { title: string; body: string; action?: string; onPress?: () => void }) {
  return (
    <View className="flex-1 justify-center gap-item px-margin" style={readable}>
      <Text accessibilityRole="header" className={cn("text-[28px] font-extrabold", HEADING)} style={{ lineHeight: 34 }}>
        {title}
      </Text>
      <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
        {body}
      </Text>
      {action && onPress ? <AccentButton label={action} onPress={onPress} /> : null}
    </View>
  );
}

// A walk from start to saved: ready, recording, paused, finished and looked over, then kept.
export default function WalkRecord() {
  const { route } = useLocalSearchParams<{ route?: string }>();
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const clearance = useWalkBarClearance();
  const { loaded, session, background } = useWalkSession();
  const { walks } = useWalks();
  const [focused, setFocused] = useState(false);
  const [follow, setFollow] = useState(true);
  const [, setBeat] = useState(0);
  const [short, setShort] = useState(false);
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [word, setWord] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => setFocused(false);
    }, []),
  );

  const stage = done ? "done" : !session ? "ready" : session.state;
  const watching = focused && (stage === "ready" || stage === "recording" || stage === "paused");
  const { state: allowed, here, gps, allow } = useHere(watching);

  useEffect(() => {
    if (stage !== "recording") return;
    const id = setInterval(() => setBeat((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [stage]);

  const figures = useMemo(() => (session ? walkFigures(session.points) : null), [session]);
  const stretches = useMemo(() => (session ? stretchPaths(session.points) : []), [session]);
  const first = session?.points[0];
  const guide = route ? walks.find((w) => w.id === route) : undefined;

  // The finished walk is named by where it began, which the phone can only say once there is signal.
  useEffect(() => {
    if (stage !== "finished" || !first) return;
    let on = true;
    void placeName(first).then((name) => on && setPlace(name));
    return () => {
      on = false;
    };
  }, [stage, first]);

  const county = first ? COUNTY_NAMES.find((n) => n === countyAt(first)) : undefined;
  const suggested = session ? defaultTitle(place ?? county ?? null, session.startedAt) : "";
  const moving = session ? movingSeconds(session) : 0;

  const mapState = useMemo<MapState>(
    () => ({
      scheme,
      walked: [],
      walks: guide ? [{ id: guide.id, loop: false, path: guide.path }] : [],
      pad: 0,
      tap: false,
      counties: false,
      live: stretches,
      me: here ? [here.lat, here.lng] : null,
      follow,
    }),
    [scheme, guide, stretches, here, follow],
  );

  const begin = () => {
    tick();
    setFollow(true);
    void startWalk(here && gps === "good" ? { lat: here.lat, lng: here.lng, alt: here.alt } : null);
  };
  const end = () => {
    if ((figures?.distanceM ?? 0) < MIN_WALK_M) return setShort(true);
    setTitle("");
    setPlace(null);
    setPhotos([]);
    setPhotoNote(null);
    setProblem(null);
    void finishWalk();
  };
  const reset = () => {
    setDone(null);
    setWord(false);
    setShort(false);
    setDiscarding(false);
    setFollow(true);
  };

  const addPhotos = async () => {
    const picked = await pickWalkPhotos(MAX_WALK_PHOTOS - photos.length).catch(() => null);
    if (!picked) return;
    setPhotos((p) => [...p, ...picked.photos].slice(0, MAX_WALK_PHOTOS));
    setPhotoNote(picked.skipped ? `${picked.skipped === 1 ? "1 photo was" : `${picked.skipped} photos were`} left out because the picture could not be read.` : null);
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setProblem(null);
    const result = await saveFinishedWalk({ title: title.trim() || suggested, place: place ?? undefined, county });
    if (result.kind === "refused") {
      setProblem(result.message);
      setSaving(false);
      return;
    }
    if (result.kind === "queued") {
      setDone({ kind: "queued", photos: photos.length });
      setSaving(false);
      return;
    }
    rememberWalk(result.walk);
    let missed = 0;
    for (const photo of photos) {
      try {
        await addWalkPhoto({ walkId: result.walk.id, image: photo.data });
      } catch {
        missed++;
      }
    }
    loadWalks();
    success();
    setDone({ kind: "saved", walk: result.walk, note: missed ? `${missed === 1 ? "1 photo" : `${missed} photos`} could not be added. You can add ${missed === 1 ? "it" : "them"} from the walk later.` : null });
    setWord(result.walk.isLoop);
    setSaving(false);
  };

  const share = (name: string, distanceM: number, seconds: number) =>
    void Share.share({ message: `${name}: ${kmText(distanceM)} in ${minutesText(seconds)}, recorded with Sláinte.` }).catch(() => {});

  let body;
  if (!loaded) body = <View className="m-margin h-[200px] rounded-[20px] bg-muted" />;
  else if (stage === "done" && done) {
    body =
      done.kind === "queued" ? (
        <Panel
          title="Kept on this phone"
          body={`There is no signal, so your walk could not be saved to your account yet. It is safe on this phone and will be saved as soon as Sláinte is open with signal.${done.photos ? " Your photos were not kept with it: add them from the walk once it is saved." : ""}`}
          action="Done"
          onPress={reset}
        />
      ) : (
        <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: clearance, gap: 12 }}>
          <Text className={cn("text-[22px] font-extrabold", HEADING)}>{walkTitle(done.walk)}</Text>
          <View className="h-[240px] overflow-hidden rounded-[20px]">
            <WalkMap stretches={[done.walk.path]} loop={done.walk.isLoop} label={`Map of ${walkTitle(done.walk)}`} />
          </View>
          <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
            <StatRow>
              {[<Stat key="d" value={distanceText(done.walk.distanceM)} label="Distance" />, <Stat key="t" value={durationText(done.walk.movingS)} label="Moving time" />]}
            </StatRow>
            <View testID="new-ground" className="flex-row items-center justify-center gap-stack rounded-[14px] bg-secondary px-item py-stack">
              <SymbolView {...symbolProps("map")} tintColor={c.foreground} size={18} />
              <Text className="flex-1 text-center text-[16px] font-bold text-foreground">
                {done.walk.newGroundM >= 10 ? `${distanceText(done.walk.newGroundM)} of new ground explored` : "No new ground this time: you have walked all of this before"}
              </Text>
            </View>
            {done.walk.isLoop ? <Text className="text-center text-[15px] text-muted-foreground">You closed a loop.</Text> : null}
            {done.note ? <Text className="text-center text-[15px] text-muted-foreground">{done.note}</Text> : null}
          </View>
          <AccentButton label="Done" onPress={reset} />
          <View className="flex-row gap-item">
            <OutlineButton className="flex-1" label="See analysis" onPress={() => { const id = done.walk.id; reset(); router.push({ pathname: "/walk/detail/[id]", params: { id } }); }} />
            <OutlineButton className="flex-1" label="Share" icon={{ sf: "square.and.arrow.up" }} onPress={() => share(walkTitle(done.walk), done.walk.distanceM, done.walk.movingS)} />
          </View>
        </ScrollView>
      );
  } else if (stage === "finished" && session && figures) {
    const climb = elevationGain(figures.track);
    body = (
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingBottom: clearance, gap: 12 }}>
        <Input
          accessibilityLabel="Name of this walk"
          value={title}
          onChangeText={setTitle}
          placeholder={suggested}
          maxLength={60}
          returnKeyType="done"
          className={cn("rounded-[14px] text-[20px] font-bold", HEADING)}
        />
        <View className="h-[240px] overflow-hidden rounded-[20px]">
          <WalkMap stretches={stretches} loop={figures.isLoop} label="Map of the walk you just finished" />
        </View>
        <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
          <StatRow>{[<Stat key="d" value={distanceText(figures.distanceM)} label="Distance" />, <Stat key="t" value={durationText(moving)} label="Moving time" />]}</StatRow>
          <StatRow>{[<Stat key="p" value={paceText(moving, figures.distanceM)} label="Avg. pace" />, <Stat key="e" value={climb === null ? "–" : `${climb} m`} label="Elevation gain" />]}</StatRow>
        </View>
        {walkPhotosAvailable ? (
          <View className={cn(CARD, "gap-stack p-item")} style={{ ...cardEdge, borderColor: c.border }}>
            <Pressable accessibilityRole="button" disabled={photos.length >= MAX_WALK_PHOTOS} onPress={() => void addPhotos()} className="min-h-[44px] flex-row items-center gap-item active:opacity-60">
              <SymbolView {...symbolProps("camera")} tintColor={c.foreground} size={20} />
              <Text className="flex-1 text-[17px] text-foreground">{photos.length ? `${photos.length} ${photos.length === 1 ? "photo" : "photos"} added` : "Add photos"}</Text>
              <SymbolView {...symbolProps("plus")} tintColor={c.mutedForeground} size={16} />
            </Pressable>
            {photos.length ? (
              <View className="flex-row flex-wrap gap-stack">
                {photos.map((p, i) => (
                  <Pressable key={`${p.uri}-${i}`} accessibilityRole="button" accessibilityLabel={`Remove photo ${i + 1}`} onPress={() => setPhotos((all) => all.filter((_, j) => j !== i))} className="active:opacity-60">
                    <Image source={{ uri: p.uri }} style={{ width: 64, height: 64, borderRadius: 10 }} contentFit="cover" accessible={false} />
                    <View className="absolute right-[2px] top-[2px] h-[20px] w-[20px] items-center justify-center rounded-full bg-card">
                      <SymbolView {...symbolProps("xmark")} tintColor={c.foreground} size={10} />
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {photoNote ? <Text className="text-[14px] text-muted-foreground">{photoNote}</Text> : null}
          </View>
        ) : null}
        <View className="min-h-[44px] flex-row items-center gap-item px-inline">
          <SymbolView {...symbolProps("lock")} tintColor={c.mutedForeground} size={18} />
          <Text className="flex-1 text-[16px] text-muted-foreground">Only you can see this walk.</Text>
        </View>
        {problem ? <Text accessibilityLiveRegion="polite" className="text-[16px]" style={{ color: c.destructive }}>{problem}</Text> : null}
        <View className="flex-row gap-item">
          <AccentButton testID="save-walk" className="flex-[1.6]" label={saving ? "Saving" : "Save walk"} disabled={saving} onPress={() => void save()} />
          <OutlineButton className="flex-1" label="Share" disabled={saving} onPress={() => share(title.trim() || suggested, figures.distanceM, moving)} />
        </View>
        {discarding ? (
          <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
            <Text className="text-[17px] text-foreground">Throw this walk away? It cannot be brought back.</Text>
            <View className="flex-row gap-item">
              <OutlineButton className="flex-1" danger label="Discard" onPress={() => { reset(); void discardWalk(); }} />
              <OutlineButton className="flex-1" label="Keep it" onPress={() => setDiscarding(false)} />
            </View>
          </View>
        ) : (
          <Pressable accessibilityRole="button" disabled={saving} onPress={() => setDiscarding(true)} className="min-h-[44px] items-center justify-center active:opacity-60">
            <Text className="text-[16px] text-muted-foreground">Discard walk</Text>
          </Pressable>
        )}
      </ScrollView>
    );
  } else if (allowed === "unavailable")
    body = <Panel title="Walking needs the newest Sláinte" body="This version of the app cannot read where the phone is. Update Sláinte, then come back." />;
  else if (allowed === "ask" && stage === "ready")
    body = (
      <Panel
        title="Record your walk"
        body="Sláinte reads where this phone is while a walk is being recorded, including while the phone is locked, to draw your walk and work out its distance. Your walks are saved to your account and only you can see them."
        action="Continue"
        onPress={() => void allow()}
      />
    );
  else if (allowed === "denied" && stage === "ready")
    body = (
      <Panel
        title="Location is switched off"
        body="Sláinte is not allowed to read where this phone is. Turn on location for Sláinte in the phone's settings, then come back."
        {...(Platform.OS === "web" ? {} : { action: "Open settings", onPress: () => void Linking.openSettings().catch(() => {}) })}
      />
    );
  else {
    const recording = stage === "recording";
    const paused = stage === "paused";
    const where = place ?? (here ? countyAt(here) : null);
    body = (
      <View className="flex-1">
        <View className="flex-1">
          <WhenOpen>
            <LiveMap state={mapState} label={recording ? `Map following your walk, ${distanceText(figures?.distanceM ?? 0)} so far` : "Map of where you are"} onEvent={(e) => e.type === "moved" && setFollow(false)} />
          </WhenOpen>
          <View className="absolute left-0 top-0 p-item" pointerEvents="none">
            {recording ? (
              <StatusPill color={c.destructive} title="Recording" sub={where} />
            ) : paused ? (
              <StatusPill color="#e0a100" title="Paused" sub={where} />
            ) : (
              <StatusPill color={gps === "good" ? walkColors.accent : "#e0a100"} title={gps === "good" ? "GPS ready" : gps === "weak" ? "GPS signal is weak" : "Finding GPS"} sub={where} />
            )}
          </View>
          <View className="absolute bottom-0 right-0 p-item">
            <MapButton label="Centre the map on me" icon={{ sf: "location" }} on={follow} onPress={() => setFollow(true)} />
          </View>
        </View>
        <View className="items-center bg-background px-margin pt-inset" style={{ paddingBottom: clearance }}>
          <View className="w-full gap-item" style={{ maxWidth: READABLE_WIDTH }}>
            <Text accessibilityRole="header" className={cn("text-[22px] font-extrabold", HEADING)}>
              {recording ? "Walk in progress" : paused ? "Walk paused" : "Ready to walk"}
            </Text>
            <StatRow>
              {[
                <Stat key="t" testID="walk-time" value={durationText(moving)} label="Time" />,
                <Stat key="d" testID="walk-distance" value={distanceText(figures?.distanceM ?? 0)} label="Distance" />,
                <Stat key="p" value={paceText(moving, figures?.distanceM ?? 0)} label="Avg. pace" />,
              ]}
            </StatRow>
            {short ? (
              <>
                <Text className="text-[16px] text-foreground" style={{ lineHeight: 22 }}>
                  That is under {MIN_WALK_M} m, too short to keep.
                </Text>
                <View className="flex-row gap-item">
                  <AccentButton className="flex-1" label="Keep walking" onPress={() => { setShort(false); if (paused) void resumeWalk(); }} />
                  <OutlineButton className="flex-1" danger label="Discard" onPress={() => { reset(); void discardWalk(); }} />
                </View>
              </>
            ) : recording ? (
              <>
                <AccentButton testID="pause-walk" label="Pause" icon={{ sf: "pause.fill", android: "pause" }} onPress={() => { tick(); void pauseWalk(); }} />
                <Text className="text-center text-[14px] text-muted-foreground">
                  {background ? "Recording carries on while your phone is locked." : "Keep Sláinte open on this screen while you walk."}
                </Text>
              </>
            ) : paused ? (
              <>
                <View className="flex-row gap-item">
                  <AccentButton testID="resume-walk" className="flex-1" label="Resume" icon={{ sf: "play.fill", android: "play_arrow" }} onPress={() => { tick(); setFollow(true); void resumeWalk(); }} />
                  <OutlineButton className="flex-1" label="Finish" icon={{ sf: "stop.fill", android: "stop" }} onPress={end} />
                </View>
                <Text className="text-center text-[14px] text-muted-foreground">
                  {session?.recovered ? "Recording stopped while Sláinte was closed. Resume to carry on, or finish to keep what was recorded." : "Your walk is paused. Nothing is being recorded."}
                </Text>
              </>
            ) : (
              <>
                <AccentButton testID="start-recording" label="Start Walk" icon={{ sf: "figure.walk" }} disabled={allowed !== "ready"} onPress={begin} />
                <Text className="text-center text-[14px] text-muted-foreground">
                  {guide ? `Following ${walkTitle(guide)}. Recording begins when you tap Start.` : gps === "weak" ? "The signal is weak. Readings that are too rough are left out." : "Recording begins when you tap Start."}
                </Text>
              </>
            )}
          </View>
        </View>
      </View>
    );
  }

  const heading = stage === "recording" ? "Recording walk" : stage === "paused" ? "Walk paused" : stage === "finished" ? "Walk complete" : stage === "done" ? (done?.kind === "saved" ? "Walk saved" : "Walk complete") : "Record walk";
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <SubHeader title={heading} onBack={() => router.navigate("/walk")} />
        {body}
        {done?.kind === "saved" && word ? <IrishWordSheet walkId={done.walk.id} onClose={() => setWord(false)} /> : null}
      </View>
    </KeyboardAvoidingView>
  );
}
