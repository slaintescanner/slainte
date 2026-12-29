import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { ElevationChart } from "@/components/walk/drawings";
import { AccentButton, CARD, cardEdge, HEADING, Note, Stat, StatRow, SubHeader } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { WalkMap } from "@/components/walk/WalkMap";
import { getWalk, type GetWalkOutput } from "@/lib/api.gen";
import { countyShapes } from "@/lib/ireland";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { kmText, minutesText, walkTitle } from "@/lib/walk-format";
import { loadWalks, useWalks } from "@/lib/walks";

// A walk already recorded, shown as a route to walk again: where it goes, how far, how long it took and how it climbs.
export default function RoutePreview() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const clearance = useWalkBarClearance();
  const { status, walks } = useWalks();
  const walk = walks.find((w) => w.id === id);
  const [detail, setDetail] = useState<GetWalkOutput | null>(null);

  useEffect(() => {
    if (!walk) loadWalks();
  }, [walk]);
  useEffect(() => {
    setDetail(null);
    if (!id) return;
    let on = true;
    getWalk({ id })
      .then((d) => on && setDetail(d))
      .catch(() => {});
    return () => {
      on = false;
    };
  }, [id]);

  const shown = detail ?? walk;
  const irish = !!shown?.county && countyShapes().some((s) => s.name === shown.county && s.land === "Ireland");
  return (
    <View className="flex-1 bg-background">
      <SubHeader title="Route preview" />
      {!shown ? (
        status === "loading" ? <View className="m-margin h-[240px] rounded-[20px] bg-muted" /> : <Note text="This route is no longer saved to your account." />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: clearance }}>
          <View className="h-[300px]">
            <WalkMap stretches={[shown.path]} loop={shown.isLoop} label={`Map of ${walkTitle(shown)}`} />
          </View>
          <View className="gap-item px-margin pt-inset" style={readable}>
            <View>
              <Text accessibilityRole="header" className={cn("text-[28px] font-extrabold", HEADING)} style={{ lineHeight: 34 }}>
                {walkTitle(shown)}
              </Text>
              {shown.county ? <Text className="text-[17px] text-muted-foreground">{irish ? `County ${shown.county}` : shown.county}</Text> : null}
            </View>
            <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
              <StatRow>
                {[
                  <Stat key="d" value={kmText(shown.distanceM)} label="Distance" />,
                  <Stat key="t" value={minutesText(shown.movingS)} label="Your time" />,
                  <Stat key="e" value={shown.elevationGainM === null ? "–" : `${shown.elevationGainM} m`} label="Elevation gain" />,
                ]}
              </StatRow>
              {detail && detail.elevation.length > 1 ? <ElevationChart profile={detail.elevation} /> : null}
            </View>
            <AccentButton label="Start Walk" icon={{ sf: "figure.walk" }} onPress={() => router.push({ pathname: "/walk/record", params: { route: shown.id } })} />
          </View>
        </ScrollView>
      )}
    </View>
  );
}
