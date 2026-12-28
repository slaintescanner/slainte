import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo } from "react";
import { Pressable, Text, useWindowDimensions, View } from "react-native";

import { MapScene } from "@/components/IrelandMap";
import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { countyShapes, frame, pathOf } from "@/lib/ireland";
import { COUNTY_DETAIL } from "@/lib/ireland-detail";
import { hairline, space } from "@/lib/theme";
import { areaText, distanceText, durationText } from "@/lib/walk-rule";
import { loadWalks, useWalks } from "@/lib/walks";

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

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IE", { weekday: "short", day: "numeric", month: "short" });

function County({ name }: { name: string }) {
  const { status, walks, totals } = useWalks();
  const { width: screen } = useWindowDimensions();
  useFocusEffect(
    useCallback(() => {
      loadWalks();
    }, []),
  );
  // The county's own, finer outline, framed with its neighbours around it.
  const scene = useMemo(() => {
    const rings = COUNTY_DETAIL.find((c) => c.name === name)?.rings;
    const shape = countyShapes().find((c) => c.name === name);
    if (!rings || !shape) return null;
    return { view: frame(rings, 0.16, 1 / 1.08), chosen: { name, d: pathOf(rings), label: shape.label } };
  }, [name]);

  if (!scene) return <MemberNote text="That county is not on the map." />;
  if (status === "loading") return <MemberSkeleton />;
  if (status === "failed" || !totals) return <MemberNote text="Your walks could not be loaded." onRetry={loadWalks} />;

  const walked = totals.counties.includes(name);
  const here = walks.filter((w) => w.county === name);
  // Sums are only shown when every walk is on the phone, so a long history never shows a short total.
  const whole = totals.walks <= walks.length;
  const loops = here.filter((w) => w.isLoop);
  return (
    <View>
      <View className="mx-margin items-center">
        <MapScene
          view={scene.view}
          width={Math.min(screen - 2 * space.margin, 420)}
          walkedIn={new Set(totals.counties)}
          distanceM={totals.distanceM}
          chosen={scene.chosen}
          onCounty={(next) => (next === name ? undefined : router.setParams({ name: next }))}
          describe={`Map of County ${name}.`}
        />
      </View>
      <Text className="mx-margin mb-group mt-item text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {walked ? `You have walked in ${name}. Tap a county beside it to move there.` : `You have not walked in ${name} yet. Record a walk here to bring it to life.`}
      </Text>
      {whole && here.length ? (
        <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
          <Line label="Walks here" value={here.length.toLocaleString("en-IE")} />
          <Line label="Distance" value={distanceText(here.reduce((sum, w) => sum + w.distanceM, 0))} />
          <Line label="Loops closed" value={loops.length.toLocaleString("en-IE")} />
          <Line label="Ground claimed" value={areaText(loops.reduce((sum, w) => sum + w.areaM2, 0))} last />
        </View>
      ) : null}
      {here.length ? (
        <>
          <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
            Latest walks here
          </Text>
          <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
            {here.slice(0, 5).map((w, i, all) => (
              <Pressable
                key={w.id}
                accessibilityRole="button"
                accessibilityLabel={`${day(w.startedAt)}, ${distanceText(w.distanceM)}`}
                onPress={() => router.push({ pathname: "/plus/walk/[id]", params: { id: w.id } })}
                className="min-h-[64px] flex-row items-center gap-item border-border px-inset py-stack active:bg-secondary"
                style={{ borderBottomWidth: i === all.length - 1 ? 0 : hairline }}
              >
                <View className="flex-1 gap-inline">
                  <Text className="text-[17px] text-foreground">{day(w.startedAt)}</Text>
                  <Text className="text-[15px] text-muted-foreground">{w.isLoop ? `Loop, ${areaText(w.areaM2)} claimed` : durationText(w.durationS)}</Text>
                </View>
                <Text className="text-[17px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                  {distanceText(w.distanceM)}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
      <Button className="mx-margin min-h-[52px] rounded-full" onPress={() => router.push("/plus/walk-record")}>
        Start a walk
      </Button>
    </View>
  );
}

// One county close up: its real outline, the long walk where it passes through, and the walks made there.
export default function CountyScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  const { membership } = useAccount();
  return (
    <MemberScreen title={name ?? ""} lead="Your walks in this county." back="Walk map">
      {() =>
        membership?.walkMap ? (
          <County name={name ?? ""} />
        ) : (
          <View className="items-center px-margin">
            <Text className="text-center text-[17px] text-muted-foreground">The walk map is not open yet.</Text>
          </View>
        )
      }
    </MemberScreen>
  );
}
