import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, Text, View } from "react-native";

import { IrelandMap } from "@/components/IrelandMap";
import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { ROUTE_M, routeProgress } from "@/lib/ireland";
import { hairline } from "@/lib/theme";
import { areaText, COUNTY_NAMES, distanceText, durationText } from "@/lib/walk-rule";
import { loadWalks, useWalks, type Walk } from "@/lib/walks";

const SHOWN = 5;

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

function day(iso: string) {
  return new Date(iso).toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" });
}

function WalkRow({ walk, last }: { walk: Walk; last: boolean }) {
  const what = walk.isLoop ? `Loop, ${areaText(walk.areaM2)} claimed` : durationText(walk.durationS);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${day(walk.startedAt)}, ${distanceText(walk.distanceM)}, ${what}`}
      onPress={() => router.push({ pathname: "/plus/walk/[id]", params: { id: walk.id } })}
      className="min-h-[64px] flex-row items-center gap-item border-border px-inset py-stack active:bg-secondary"
      style={{ borderBottomWidth: last ? 0 : hairline }}
    >
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] text-foreground">{day(walk.startedAt)}</Text>
        <Text className="text-[15px] text-muted-foreground">{what}</Text>
      </View>
      <Text className="text-[17px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {distanceText(walk.distanceM)}
      </Text>
    </Pressable>
  );
}

function Overview() {
  const { status, walks, totals } = useWalks();
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );

  if (status === "loading") return <MemberSkeleton />;
  if (status === "failed" || !totals) return <MemberNote text="Your walks could not be loaded." onRetry={loadWalks} />;

  const progress = routeProgress(totals.distanceM);
  const recent = walks.slice(0, SHOWN);
  return (
    <View>
      <IrelandMap counties={totals.counties} distanceM={totals.distanceM} onCounty={(name) => router.push({ pathname: "/plus/county/[name]", params: { name } })} />
      <View className="mx-margin mb-group mt-item items-center gap-inline">
        <Text className="text-center text-[17px] font-bold text-foreground">Mizen Head to Malin Head</Text>
        <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          {progress.next
            ? `${distanceText(totals.distanceM)} of ${Math.round(ROUTE_M / 1000)} km walked. Next stop ${progress.next.name}, ${progress.next.awayM >= 10_000 ? `${Math.round(progress.next.awayM / 1000)} km` : distanceText(progress.next.awayM)} on. Tap a county to see it close up.`
            : `You have walked the length of Ireland, all ${Math.round(ROUTE_M / 1000)} km of it.`}
        </Text>
      </View>
      <Button className="mx-margin mb-group min-h-[52px] rounded-full" onPress={() => router.push("/plus/walk-record")}>
        Start a walk
      </Button>
      <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        <Line label="Loops closed" value={totals.loops.toLocaleString("en-IE")} />
        <Line label="Ground claimed" value={areaText(totals.areaM2)} />
        <Line label="Counties" value={`${totals.counties.length} of ${COUNTY_NAMES.length}`} last />
      </View>
      {recent.length ? (
        <>
          <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
            Latest walks
          </Text>
          <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
            {recent.map((w, i) => (
              <WalkRow key={w.id} walk={w} last={i === recent.length - 1} />
            ))}
          </View>
        </>
      ) : (
        <Text className="mx-margin mb-group text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          Walk a loop that ends within 200 m of where you started and the ground inside it is yours on the map.
        </Text>
      )}
      <Text className="mx-margin text-center text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
        County outlines from OSNI open data and the Click That Hood project.
      </Text>
    </View>
  );
}

// The walk map's front page: the island, how far along it the walks add up to, and the way into a new walk.
export default function WalksScreen() {
  const { membership } = useAccount();
  return (
    <MemberScreen title="Walk map" lead="Your walks, across Ireland." back="Account">
      {() =>
        membership?.walkMap ? (
          <Overview />
        ) : (
          <View className="items-center px-margin">
            <Text className="text-center text-[17px] text-muted-foreground">The walk map is not open yet.</Text>
          </View>
        )
      }
    </MemberScreen>
  );
}
