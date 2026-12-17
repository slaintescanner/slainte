import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { IrishBadge } from "@/components/IrishBadge";
import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { SwapRow } from "@/components/SwapCard";
import { Button } from "@/components/ui/Button";
import { type ListMySwapsOutput, listMySwaps } from "@/lib/api.gen";
import { bandColor } from "@/lib/bands";

type State = { status: "loading" } | { status: "failed" } | { status: "ready"; items: ListMySwapsOutput["items"] };

function Body() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    listMySwaps()
      .then((r) => live && setState({ status: "ready", items: r.items }))
      .catch(() => live && setState({ status: "failed" }));
    return () => {
      live = false;
    };
  }, [attempt]);

  if (state.status === "loading") return <MemberSkeleton />;
  if (state.status === "failed") return <MemberNote text="Your swaps could not be loaded." onRetry={() => setAttempt((n) => n + 1)} />;
  if (state.items.length === 0) {
    return (
      <View className="items-center gap-item px-margin">
        <Text className="text-center text-[17px] text-muted-foreground">
          Nothing to swap yet. Scan a product and anything scoring under Excellent will show up here with a better option.
        </Text>
        <Button onPress={() => router.navigate("/scan")}>Scan a product</Button>
      </View>
    );
  }

  return (
    <View>
      {state.items.map(({ original, swap }) => (
        <View key={original.barcode} className="mx-margin mb-item gap-item rounded-[28px] bg-card p-margin">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`You scanned ${original.name}, score ${original.score}`}
            onPress={() => router.push({ pathname: "/product/[barcode]", params: { barcode: original.barcode } })}
            className="min-h-[44px] flex-row items-center justify-between gap-item rounded-[12px] active:bg-secondary"
          >
            <View className="flex-1 gap-inline">
              <Text className="text-[13px] font-bold uppercase text-muted-foreground" style={{ letterSpacing: 1.8 }}>
                You scanned
              </Text>
              <Text className="text-[17px] font-bold text-primary" numberOfLines={1}>
                {original.name}
              </Text>
              {original.irish ? <IrishBadge /> : null}
            </View>
            <Text style={{ fontSize: 22, lineHeight: 28, fontWeight: "800", color: bandColor(original.band), fontVariant: ["tabular-nums"] }}>{original.score}</Text>
          </Pressable>
          {swap ? <SwapRow swap={swap} /> : <Text className="text-[15px] text-muted-foreground">No better match in our catalogue yet.</Text>}
        </View>
      ))}
    </View>
  );
}

// The site's Sláinte+ Better Swaps page.
export default function MySwapsScreen() {
  return (
    <MemberScreen title="Better Swaps" lead="Better-scoring alternatives for the lowest-scoring products you've scanned.">
      {() => <Body />}
    </MemberScreen>
  );
}
