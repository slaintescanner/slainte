import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MemberNote } from "@/components/MemberScreen";
import { TileMap } from "@/components/TileMap";
import { Button } from "@/components/ui/Button";
import { countyShapes } from "@/lib/ireland";
import { deleteWalk } from "@/lib/api.gen";
import { readable, READABLE_WIDTH } from "@/lib/layout";
import { hairline, useThemeColors } from "@/lib/theme";
import { fit } from "@/lib/tiles";
import { areaText, distanceText, durationText } from "@/lib/walk-rule";
import { loadWalks, useWalks } from "@/lib/walks";

const MAP_HEIGHT = 360;

function Line({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View className="min-h-[52px] flex-row items-center justify-between gap-inset border-border px-inset" style={{ borderBottomWidth: last ? 0 : hairline }}>
      <Text className="text-[17px] text-foreground">{label}</Text>
      <Text className="flex-1 text-right text-[17px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}

// One saved walk: where it went, what it came to, and the way to remove it.
export default function WalkScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const { status, walks } = useWalks();
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState<"no" | "busy" | "failed">("no");
  const walk = walks.find((w) => w.id === id);

  useEffect(() => {
    if (!walk) loadWalks();
  }, [walk]);

  const path = (walk?.path ?? []).map((p) => ({ lat: p[0] ?? 0, lng: p[1] ?? 0 }));
  const view = fit(path, Math.min(width, READABLE_WIDTH), MAP_HEIGHT);
  const when = walk ? new Date(walk.startedAt).toLocaleDateString("en-IE", { weekday: "long", day: "numeric", month: "long" }) : "";

  const remove = () => {
    if (!walk) return;
    setRemoving("busy");
    deleteWalk({ id: walk.id })
      .then(() => {
        loadWalks();
        router.back();
      })
      .catch(() => setRemoving("failed"));
  };

  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ ...readable, paddingBottom: insets.bottom + 40 }}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Walk map",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      {!walk ? (
        <View className="pt-group">
          {status === "loading" ? (
            <View className="mx-margin h-[200px] rounded-card bg-muted" />
          ) : status === "failed" ? (
            <MemberNote text="This walk could not be loaded." onRetry={loadWalks} />
          ) : (
            <MemberNote text="This walk is no longer here." />
          )}
        </View>
      ) : (
        <>
          <View style={{ height: MAP_HEIGHT }}>
            <TileMap center={view.center} zoom={view.zoom} track={path} loops={walk.isLoop ? [path] : []} start={path[0] ?? null} label={`Street map of your walk on ${when}`} />
          </View>
          <View className="gap-inline px-margin pb-group pt-margin">
            <Text accessibilityRole="header" className="text-[28px] font-extrabold text-primary" style={{ lineHeight: 34, letterSpacing: -0.4 }}>
              {walk.isLoop ? "Loop closed" : "Walk"}
            </Text>
            <Text className="text-[17px] text-muted-foreground">{walk.county ? `${when}, ${countyShapes().some((c) => c.name === walk.county && c.land === "Ireland") ? "County " : ""}${walk.county}` : when}</Text>
          </View>
          <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
            <Line label="Distance" value={distanceText(walk.distanceM)} />
            <Line label="Time" value={durationText(walk.durationS)} last={!walk.isLoop} />
            {walk.isLoop ? <Line label="Ground claimed" value={areaText(walk.areaM2)} last /> : null}
          </View>
          {asking ? (
            <View className="mx-margin gap-item rounded-card bg-card p-inset">
              <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
                {removing === "failed" ? "This walk could not be deleted. Try again." : walk.isLoop ? "Delete this walk and the ground it claimed? This cannot be undone." : "Delete this walk? This cannot be undone."}
              </Text>
              <Button className="rounded-full bg-destructive active:bg-destructive/90" disabled={removing === "busy"} onPress={remove}>
                {removing === "busy" ? "Deleting" : "Delete walk"}
              </Button>
              <Button variant="ghost" className="rounded-full" disabled={removing === "busy"} onPress={() => setAsking(false)}>
                Keep it
              </Button>
            </View>
          ) : (
            <Button variant="ghost" className="mx-margin rounded-full" onPress={() => setAsking(true)}>
              Delete walk
            </Button>
          )}
        </>
      )}
    </ScrollView>
  );
}
