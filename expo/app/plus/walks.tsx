import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, Text, View } from "react-native";

import { IrelandMap } from "@/components/IrelandMap";
import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { countyShapes, LONG_WALKS, type LongWalk } from "@/lib/ireland";
import { hairline } from "@/lib/theme";
import { areaText, distanceText, durationText } from "@/lib/walk-rule";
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

// Where a long walk stands: how much of it the total distance covers, and the stop that comes next.
function LongWalkNote({ walk, distanceM }: { walk: LongWalk; distanceM: number }) {
  const { next } = walk.progress(distanceM);
  const whole = Math.round(walk.lengthM / 1000);
  const first = walk.stops[0]!.name;
  const last = walk.stops[walk.stops.length - 1]!.name;
  return (
    <View className="items-center gap-inline">
      <Text className="text-center text-[17px] font-bold text-foreground">
        {first} to {last}
      </Text>
      <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {next
          ? `${distanceText(distanceM)} of ${whole.toLocaleString("en-IE")} km walked. Next stop ${next.name}, ${next.awayM >= 10_000 ? `${Math.round(next.awayM / 1000)} km` : distanceText(next.awayM)} on.`
          : `You have walked the length of ${walk.island}, all ${whole.toLocaleString("en-IE")} km of it.`}
      </Text>
    </View>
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

  const irish = new Set(countyShapes().filter((c) => c.land === "Ireland").map((c) => c.name));
  const inIreland = totals.counties.filter((c) => irish.has(c)).length;
  const recent = walks.slice(0, SHOWN);
  return (
    <View>
      <IrelandMap counties={totals.counties} distanceM={totals.distanceM} onCounty={(name) => router.push({ pathname: "/plus/county/[name]", params: { name } })} />
      <View className="mx-margin mb-group mt-item gap-item">
        {LONG_WALKS.map((w) => (
          <LongWalkNote key={w.island} walk={w} distanceM={totals.distanceM} />
        ))}
        <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          Every walk counts towards both. Tap a county to see it close up.
        </Text>
      </View>
      <Button className="mx-margin mb-group min-h-[52px] rounded-full" onPress={() => router.push("/plus/walk-record")}>
        Start a walk
      </Button>
      <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        <Line label="Loops closed" value={totals.loops.toLocaleString("en-IE")} />
        <Line label="Ground claimed" value={areaText(totals.areaM2)} />
        <Line label="Counties in Ireland" value={`${inIreland} of ${irish.size}`} />
        <Line label="Counties in Britain" value={`${totals.counties.length - inIreland} of ${countyShapes().length - irish.size}`} last />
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
        Outlines from the Office for National Statistics and OSNI open data, under the Open Government Licence v3.0, and the Click That Hood project. Contains OS data © Crown copyright and database right 2023.
      </Text>
    </View>
  );
}

// The walk map's front page: both islands, how far along it the walks add up to, and the way into a new walk.
export default function WalksScreen() {
  const { membership } = useAccount();
  return (
    <MemberScreen title="Walk map" lead="Your walks, across Ireland and Britain." back="Account">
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
