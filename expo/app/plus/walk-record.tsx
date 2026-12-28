import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useMemo, useState } from "react";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TileMap } from "@/components/TileMap";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { saveWalk } from "@/lib/api.gen";
import { success, tick } from "@/lib/haptics";
import { countyAt } from "@/lib/ireland";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { areaText, COUNTY_NAMES, distanceText, durationText, LOOP_CLOSE_M, LOOP_MIN_DISTANCE_M, MIN_WALK_M, summarise, thin, type WalkPoint } from "@/lib/walk-rule";
import { useWalkRecorder } from "@/lib/walk-recorder";
import { loadWalks, useWalks, type Walk } from "@/lib/walks";

type Ending = { step: "none" } | { step: "short" } | { step: "saving"; track: WalkPoint[] } | { step: "failed"; track: WalkPoint[] } | { step: "saved"; walk: Walk };

const places = (path: readonly (readonly number[])[]) => path.map((p) => ({ lat: p[0] ?? 0, lng: p[1] ?? 0 }));

function Panel({ title, body, action, onPress }: { title: string; body: string; action?: string; onPress?: () => void }) {
  return (
    <View className="flex-1 justify-center gap-item bg-background px-margin">
      <Text accessibilityRole="header" className="text-[22px] font-extrabold text-primary">
        {title}
      </Text>
      <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
        {body}
      </Text>
      {action && onPress ? (
        <Button className="min-h-[52px] rounded-full" onPress={onPress}>
          {action}
        </Button>
      ) : null}
    </View>
  );
}

function ZoomButton({ label, name, onPress, off }: { label: string; name: "plus" | "minus"; onPress: () => void; off: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off }}
      disabled={off}
      onPress={onPress}
      className="h-[44px] w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary"
      style={{ opacity: off ? 0.5 : 1 }}
    >
      <SymbolView {...symbolProps(name)} tintColor={c.primary} size={20} />
    </Pressable>
  );
}

// A walk as it happens: the street map follows the phone, and a loop that closes claims the ground inside it.
export default function WalkRecordScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { membership } = useAccount();
  const { state, me, track, allow, start, finish } = useWalkRecorder();
  const { walks } = useWalks();
  const [zoom, setZoom] = useState(16);
  const [ending, setEnding] = useState<Ending>({ step: "none" });
  const [, setBeat] = useState(0);

  const recording = state === "recording";
  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => setBeat((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [recording]);
  useEffect(loadWalks, []);

  const claimed = useMemo(() => walks.filter((w) => w.isLoop).map((w) => places(w.path)), [walks]);
  const live = summarise(track);
  const first = track[0];
  const elapsed = recording && first ? (Date.now() - first.t) / 1000 : live.durationS;

  const save = (points: WalkPoint[]) => {
    setEnding({ step: "saving", track: points });
    const county = points[0] ? countyAt(points[0]) : null;
    const known = COUNTY_NAMES.find((n) => n === county);
    saveWalk({ points: thin(points, 6000), ...(known ? { county: known } : {}) })
      .then((walk) => {
        if (walk.isLoop) success();
        setEnding({ step: "saved", walk });
        loadWalks();
      })
      .catch(() => setEnding({ step: "failed", track: points }));
  };

  const onFinish = () => {
    const points = finish();
    if (summarise(points).distanceM < MIN_WALK_M) return setEnding({ step: "short" });
    save(points);
  };

  const shown = ending.step === "saved" ? places(ending.walk.path) : ending.step === "saving" || ending.step === "failed" ? ending.track : track;
  const center = me ?? shown[shown.length - 1] ?? null;
  const holding = recording || ending.step === "saving";

  let body;
  if (!membership?.walkMap) body = <Panel title="Not open yet" body="The walk map is not open yet." />;
  else if (state === "unavailable")
    body = <Panel title="The walk map needs the newest Sláinte" body="This version of the app cannot read where the phone is. Update Sláinte, then come back." />;
  else if (state === "ask")
    body = (
      <Panel
        title="Record your walk"
        body="Sláinte reads where this phone is while this screen is open, to draw your walk on the map. Your walks are saved to your account and only you can see them."
        action="Continue"
        onPress={() => void allow()}
      />
    );
  else if (state === "denied")
    body = (
      <Panel
        title="Location is switched off"
        body="Sláinte is not allowed to read where this phone is. Turn on location for Sláinte in the phone's settings, then come back."
        {...(Platform.OS === "web" ? {} : { action: "Open settings", onPress: () => void Linking.openSettings().catch(() => {}) })}
      />
    );
  else
    body = (
      <>
        {center ? (
          <TileMap
            center={center}
            zoom={zoom}
            track={shown}
            loops={claimed}
            start={shown[0] ?? null}
            me={ending.step === "saved" ? null : me}
            label={recording ? `Street map following your walk, ${distanceText(live.distanceM)} so far` : "Street map of where you are"}
          >
            <View className="absolute right-0 gap-stack p-item" style={{ top: 0 }}>
              <ZoomButton label="Zoom in" name="plus" off={zoom >= 18} onPress={() => setZoom((z) => Math.min(18, z + 1))} />
              <ZoomButton label="Zoom out" name="minus" off={zoom <= 12} onPress={() => setZoom((z) => Math.max(12, z - 1))} />
            </View>
          </TileMap>
        ) : (
          <View className="flex-1 items-center justify-center bg-muted px-margin">
            <Text className="text-center text-[17px] text-muted-foreground">Finding where you are</Text>
          </View>
        )}
        <View className="gap-item bg-background px-margin pt-inset" style={{ paddingBottom: insets.bottom + 16 }}>
          {ending.step === "saved" ? (
            <>
              <Text accessibilityRole="header" className="text-[22px] font-extrabold text-primary">
                {ending.walk.isLoop ? "Loop closed" : "Walk saved"}
              </Text>
              <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
                {ending.walk.isLoop
                  ? `${distanceText(ending.walk.distanceM)} in ${durationText(ending.walk.durationS)}. You claimed ${areaText(ending.walk.areaM2)}.`
                  : `${distanceText(ending.walk.distanceM)} in ${durationText(ending.walk.durationS)}. It did not end within ${LOOP_CLOSE_M} m of its start, so no ground was claimed.`}
              </Text>
              <Button className="min-h-[52px] rounded-full" onPress={() => router.back()}>
                Done
              </Button>
            </>
          ) : ending.step === "failed" ? (
            <>
              <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
                Your walk could not be saved. It is still here, so try again when you have signal.
              </Text>
              <Button className="min-h-[52px] rounded-full" onPress={() => save(ending.track)}>
                Try again
              </Button>
            </>
          ) : (
            <>
              <View className="flex-row items-baseline justify-between gap-item">
                <Text testID="walk-distance" className="text-[44px] font-extrabold text-foreground" style={{ lineHeight: 52, letterSpacing: -0.8, fontVariant: ["tabular-nums"] }}>
                  {distanceText(live.distanceM)}
                </Text>
                <Text className="text-[22px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                  {durationText(elapsed)}
                </Text>
              </View>
              <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
                {ending.step === "saving"
                  ? "Saving your walk"
                  : ending.step === "short" && !recording
                    ? `That was too short to keep. A walk needs at least ${MIN_WALK_M} m.`
                    : !recording
                      ? `Finish within ${LOOP_CLOSE_M} m of where you start and the ground inside your loop is yours. Keep Sláinte open while you walk.`
                      : live.distanceM < LOOP_MIN_DISTANCE_M
                        ? `A loop needs at least ${LOOP_MIN_DISTANCE_M} m.`
                        : live.fromStartM <= LOOP_CLOSE_M
                          ? "You are back near your start. Finish now to close the loop."
                          : `${distanceText(live.fromStartM)} from where you started.`}
              </Text>
              {recording ? (
                <Button className="min-h-[52px] rounded-full" onPress={onFinish}>
                  Finish walk
                </Button>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: !me || ending.step === "saving" }}
                  disabled={!me || ending.step === "saving"}
                  onPress={() => {
                    tick();
                    setEnding({ step: "none" });
                    start();
                  }}
                  className="min-h-[52px] items-center justify-center rounded-full bg-primary active:bg-primary/90"
                  style={{ opacity: !me || ending.step === "saving" ? 0.5 : 1 }}
                >
                  <Text className="text-[17px] font-semibold text-primary-foreground">Start walk</Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      </>
    );

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: true,
          title: recording ? "Walking" : "",
          headerBackTitle: "Walk map",
          headerBackVisible: !holding,
          gestureEnabled: !holding,
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      {body}
    </View>
  );
}
