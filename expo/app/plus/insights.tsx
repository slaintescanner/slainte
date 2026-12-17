import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { IrishBadge } from "@/components/IrishBadge";
import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { type GetMyInsightsOutput, getMyInsights } from "@/lib/api.gen";
import { bandColor, bandLabel } from "@/lib/bands";

type State = { status: "loading" } | { status: "failed" } | { status: "ready"; data: GetMyInsightsOutput };

function bandOf(score: number) {
  return score >= 75 ? "Excellent" : score >= 50 ? "Good" : score >= 25 ? "Poor" : "Bad";
}

function Stat({ label, value, color }: { label: string; value: string; color?: string | undefined }) {
  return (
    <View className="mx-margin mb-item items-center rounded-[28px] bg-card p-margin">
      <Text className={color ? "" : "text-primary"} style={{ fontSize: 34, lineHeight: 41, fontWeight: "800", fontVariant: ["tabular-nums"], ...(color ? { color } : {}) }}>
        {value}
      </Text>
      <Text className="text-[15px] font-bold text-muted-foreground">{label}</Text>
    </View>
  );
}

function Body() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    getMyInsights()
      .then((data) => live && setState({ status: "ready", data }))
      .catch(() => live && setState({ status: "failed" }));
    return () => {
      live = false;
    };
  }, [attempt]);

  if (state.status === "loading") return <MemberSkeleton />;
  if (state.status === "failed") return <MemberNote text="Your insights could not be loaded." onRetry={() => setAttempt((n) => n + 1)} />;
  const data = state.data;
  if (data.total === 0) {
    return (
      <View className="items-center gap-item px-margin">
        <Text className="text-center text-[17px] text-muted-foreground">No scans yet. Scan a product and your insights will build up here.</Text>
        <Button onPress={() => router.navigate("/scan")}>Scan a product</Button>
      </View>
    );
  }
  const max = Math.max(1, ...data.bands.map((b) => b.count));

  return (
    <View>
      <Stat label="Products scanned" value={String(data.total)} />
      <Stat label="With a score" value={String(data.scored)} />
      <Stat label="Average score" value={data.average === null ? "None yet" : String(data.average)} color={data.average === null ? undefined : bandColor(bandOf(data.average))} />

      <View className="mx-margin mb-item mt-group rounded-[28px] bg-card p-margin">
        <Text accessibilityRole="header" className="mb-item text-[22px] font-extrabold text-primary">
          Your scans by band
        </Text>
        {data.bands.map((b) => (
          <View key={b.band} accessible accessibilityLabel={`${bandLabel(b.band)}: ${b.count}`} className="min-h-[44px] flex-row items-center gap-item">
            <Text className="w-[88px] text-[15px] font-bold text-primary">{bandLabel(b.band)}</Text>
            <View className="h-[16px] flex-1 overflow-hidden rounded-full bg-background">
              <View style={{ height: 16, width: `${(b.count / max) * 100}%`, backgroundColor: bandColor(b.band), borderRadius: 8 }} />
            </View>
            <Text className="w-[32px] text-right text-[15px] font-bold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {b.count}
            </Text>
          </View>
        ))}
      </View>

      <View className="mx-margin mb-item rounded-[28px] bg-card p-margin">
        <Text accessibilityRole="header" className="mb-stack text-[17px] font-extrabold text-primary">
          Most-scanned shelves
        </Text>
        {data.categories.length === 0 ? (
          <Text className="text-[15px] text-muted-foreground">Not enough product types yet.</Text>
        ) : (
          data.categories.map((cat) => (
            <View key={cat.category} className="min-h-[36px] flex-row items-center justify-between gap-item">
              <Text className="flex-1 text-[15px] capitalize text-muted-foreground" numberOfLines={1}>
                {cat.category}
              </Text>
              <Text className="text-[15px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                {cat.count}
              </Text>
            </View>
          ))
        )}
      </View>

      <View className="mx-margin rounded-[28px] bg-card p-margin">
        <Text accessibilityRole="header" className="mb-stack text-[17px] font-extrabold text-primary">
          Lowest scores
        </Text>
        {data.lowest.map((p) => (
          <Pressable
            key={p.barcode}
            accessibilityRole="button"
            accessibilityLabel={`${p.name}, score ${p.score}`}
            onPress={() => router.push({ pathname: "/product/[barcode]", params: { barcode: p.barcode } })}
            className="min-h-[44px] flex-row items-center justify-between gap-item rounded-[12px] active:bg-secondary"
          >
            <View className="flex-1 gap-inline py-inline">
              <Text className="text-[15px] text-muted-foreground" numberOfLines={1}>
                {p.name}
              </Text>
              {p.irish ? <IrishBadge /> : null}
            </View>
            <Text style={{ fontSize: 15, fontWeight: "800", color: bandColor(bandOf(p.score)), fontVariant: ["tabular-nums"] }}>{p.score}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// The site's Deeper Insights page.
export default function InsightsScreen() {
  return (
    <MemberScreen title="Deeper Insights" lead="What your own Sláinte scan history says about the products you buy.">
      {() => <Body />}
    </MemberScreen>
  );
}
