import { router } from "expo-router";
import { useEffect, useState } from "react";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { ProductThumb } from "@/components/ProductRow";
import { SwapRow } from "@/components/SwapCard";
import { Button } from "@/components/ui/Button";
import { type ListMySwapsOutput, listMySwaps } from "@/lib/api.gen";
import { bandColor, bandLabel } from "@/lib/bands";
import { swapSummary } from "@/lib/swap-summary";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { tidyName } from "@/lib/tidy-name";

type State = { status: "loading" } | { status: "failed" } | { status: "ready"; items: ListMySwapsOutput["items"] };

function Body() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const c = useThemeColors();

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

  // Older answers could carry a product with no better match; those are not swaps.
  const pairs = state.items.flatMap((item) => (item.swap ? [{ original: item.original, swap: item.swap }] : []));
  if (pairs.length === 0) {
    return (
      <View className="items-center gap-item px-margin">
        <Text className="text-center text-[17px] text-muted-foreground">
          No better match yet for what you've scanned. New products are added all the time, so scan a few more and check back.
        </Text>
        <Button onPress={() => router.navigate("/scan")}>Scan a product</Button>
      </View>
    );
  }

  return (
    <View>
      <Text className="mx-margin mb-item text-center text-[15px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
        {swapSummary(pairs.map((p) => p.swap.gain))}
      </Text>
      {pairs.map(({ original, swap }) => (
        <View key={original.barcode} className="mx-margin mb-item gap-item rounded-[28px] bg-card p-inset">
          {/* What you buy now, kept small: the eye should land on the better one. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Instead of ${tidyName(original.name)}, score ${original.score}, ${bandLabel(original.band)}`}
            onPress={() => router.push({ pathname: "/product/[barcode]", params: { barcode: original.barcode } })}
            className="min-h-[44px] flex-row items-center gap-item rounded-[12px] active:bg-secondary"
          >
            <ProductThumb uri={original.imageUrl ?? null} size={44} />
            <View className="flex-1">
              <Text className="text-[13px] font-bold text-muted-foreground">Instead of</Text>
              <Text className="text-[15px] font-bold text-foreground" style={{ lineHeight: 20 }} numberOfLines={2}>
                {tidyName(original.name)}
              </Text>
            </View>
            <View className="items-end">
              <Text style={{ fontSize: 20, lineHeight: 24, fontWeight: "800", color: bandColor(original.band), fontVariant: ["tabular-nums"] }}>{original.score}</Text>
              <Text className="text-[13px] font-bold uppercase text-muted-foreground" style={{ letterSpacing: 1 }}>
                {bandLabel(original.band)}
              </Text>
            </View>
          </Pressable>
          <View className="flex-row items-center gap-stack">
            <View className="h-hairline flex-1 bg-border" />
            <SymbolView {...symbolProps("arrow.down")} size={14} tintColor={c.primary} />
            <Text className="text-[13px] font-extrabold uppercase text-primary" style={{ letterSpacing: 1.4 }}>
              Try this
            </Text>
            <View className="h-hairline flex-1 bg-border" />
          </View>
          <SwapRow swap={swap} flat than="it" />
        </View>
      ))}
    </View>
  );
}

// The site's Sláinte+ Better Swaps page.
export default function MySwapsScreen() {
  return (
    <MemberScreen title="Better Swaps" lead="The lowest scorers you've scanned, each with a better one of the same kind.">
      {() => <Body />}
    </MemberScreen>
  );
}
