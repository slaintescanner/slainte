import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ProductRow } from "@/components/ProductRow";
import { ScoreRing } from "@/components/ScoreRing";
import { Button } from "@/components/ui/Button";
import { type GetProductOutput, type GetSwapsOutput, getProduct, getSwaps } from "@/lib/api.gen";
import { bandColor, bandInk, bandLabel } from "@/lib/bands";
import { recordScan } from "@/lib/history";
import { readable } from "@/lib/layout";
import { hairline, useThemeColors } from "@/lib/theme";

type Product = NonNullable<GetProductOutput["product"]>;
type State = { status: "loading" } | { status: "failed" } | { status: "missing" } | { status: "ready"; product: Product };

const concernLabel: Record<string, string> = { high: "High concern", moderate: "Moderate concern", low: "Low concern" };
const concernBand = { high: "Bad", moderate: "Poor", low: "Good" } as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-group px-margin">
      <Text accessibilityRole="header" className="mb-item text-[22px] font-bold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function ProductScreen() {
  const { barcode } = useLocalSearchParams<{ barcode: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [state, setState] = useState<State>({ status: "loading" });
  const [swaps, setSwaps] = useState<GetSwapsOutput["swaps"]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    setSwaps([]);
    getProduct({ barcode })
      .then((r) => {
        if (!live) return;
        if (!r.product) {
          setState(r.reason === "network_error" ? { status: "failed" } : { status: "missing" });
          return;
        }
        const p = r.product;
        setState({ status: "ready", product: p });
        recordScan({ barcode: p.barcode, name: p.name, brand: p.brand, imageUrl: p.imageUrl, score: p.score, band: p.band });
        if (p.score !== null) {
          getSwaps({ barcode: p.barcode })
            .then((s) => live && setSwaps(s.swaps))
            .catch(() => {});
        }
      })
      .catch(() => live && setState({ status: "failed" }));
    return () => {
      live = false;
    };
  }, [barcode, attempt]);

  const share = useCallback((p: Product) => {
    const line = p.score === null ? p.name : `${p.name} scores ${p.score} on Sláinte`;
    void Share.share(Platform.OS === "ios" ? { message: line, url: p.webUrl } : { message: `${line} ${p.webUrl}` }).catch(() => {});
  }, []);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Back",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
      >
        {state.status === "loading" ? (
          <View className="items-center gap-inset px-margin pt-inset">
            <View className="h-[148px] w-[148px] rounded-full bg-muted" />
            <View className="h-[22px] w-2/3 rounded-full bg-muted" />
            <View className="h-[14px] w-1/3 rounded-full bg-muted" />
            <View className="mt-inset h-[14px] w-full rounded-full bg-muted" />
            <View className="h-[14px] w-5/6 rounded-full bg-muted" />
          </View>
        ) : state.status === "failed" ? (
          <View className="items-start gap-item px-margin pt-group">
            <Text className="text-[22px] font-bold text-foreground">This product could not be loaded</Text>
            <Text className="text-[17px] text-muted-foreground">Check your connection and try again.</Text>
            <Button onPress={() => setAttempt((n) => n + 1)}>Try again</Button>
          </View>
        ) : state.status === "missing" ? (
          <View className="items-start gap-item px-margin pt-group">
            <Text className="text-[22px] font-bold text-foreground">Sláinte has not seen this one yet</Text>
            <Text className="text-[17px] text-muted-foreground">No label is on file for barcode {barcode}. Check the digits, or try another pack.</Text>
            <Button onPress={() => router.back()}>Scan another</Button>
          </View>
        ) : (
          <Ready product={state.product} swaps={swaps} onShare={share} />
        )}
      </ScrollView>
    </>
  );
}

function Ready({ product: p, swaps, onShare }: { product: Product; swaps: GetSwapsOutput["swaps"]; onShare: (p: Product) => void }) {
  return (
    <View>
      <View className="flex-row items-center gap-inset px-margin">
        <ScoreRing score={p.score} band={p.band} />
        <View className="flex-1 gap-stack">
          <View className="self-start rounded-full px-[12px] py-[5px]" style={{ backgroundColor: bandColor(p.band) }}>
            <Text style={{ color: bandInk(p.band), fontSize: 15, fontWeight: "800" }}>{bandLabel(p.band)}</Text>
          </View>
          <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground" style={{ lineHeight: 27 }}>
            {p.name}
          </Text>
          {p.brand ? <Text className="text-[15px] text-muted-foreground">{p.brand}</Text> : null}
          {p.irish ? (
            <View className="self-start rounded-full bg-secondary px-[10px] py-[4px]">
              <Text className="text-[13px] font-semibold text-secondary-foreground">Irish</Text>
            </View>
          ) : null}
        </View>
      </View>

      {p.headline ? <Text className="mt-inset px-margin text-[17px] font-semibold text-foreground" style={{ lineHeight: 23 }}>{p.headline}</Text> : null}
      {p.summary ? <Text className="mt-stack px-margin text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>{p.summary}</Text> : null}
      {p.score === null ? (
        <Text className="mt-inset px-margin text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
          There is not enough label information on file to score this product yet.
        </Text>
      ) : null}

      {p.imageUrl ? (
        <View className="mt-group px-margin">
          <Image
            source={{ uri: p.imageUrl }}
            style={{ width: "100%", height: 220, borderRadius: 22 }}
            contentFit="contain"
            transition={200}
            accessibilityLabel={`Photo of ${p.name}`}
            className="bg-card"
          />
        </View>
      ) : null}

      {swaps.length > 0 ? (
        <View className="mt-group">
          <Text accessibilityRole="header" className="mb-stack px-margin text-[22px] font-bold text-foreground">
            Better swaps
          </Text>
          {swaps.map((s) => (
            <ProductRow key={s.barcode} product={s} detail={[s.brand, s.reasons[0]].filter(Boolean).join(" · ")} />
          ))}
        </View>
      ) : null}

      {p.flagged.length > 0 ? (
        <Section title="Worth knowing">
          {p.flagged.map((f, i) => (
            <View key={`${f.name}-${i}`} className="flex-row gap-item py-stack">
              <View style={{ width: 10, height: 10, borderRadius: 5, marginTop: 7, backgroundColor: bandColor(concernBand[f.concern as keyof typeof concernBand] ?? null) }} />
              <View className="flex-1">
                <Text className="text-[17px] font-semibold text-foreground">{f.name}</Text>
                <Text className="text-[13px] font-semibold text-muted-foreground">{concernLabel[f.concern] ?? "Flagged"}</Text>
                <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>{f.note}</Text>
              </View>
            </View>
          ))}
        </Section>
      ) : null}

      {p.nutritionPer100.length > 0 ? (
        <Section title="Nutrition per 100 g or ml">
          {p.nutritionPer100.map((n, i) => (
            <View
              key={n.label}
              className="min-h-[44px] flex-row items-center justify-between border-border"
              style={{ borderBottomWidth: i === p.nutritionPer100.length - 1 ? 0 : hairline }}
            >
              <Text className="flex-1 text-[17px] text-foreground">{n.label}</Text>
              <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {Number(n.value.toFixed(n.unit === "kcal" ? 0 : 2))} <Text className="text-[13px] font-normal text-muted-foreground">{n.unit}</Text>
              </Text>
            </View>
          ))}
          {p.servingSize ? <Text className="mt-stack text-[13px] text-muted-foreground">Pack serving: {p.servingSize}</Text> : null}
        </Section>
      ) : null}

      {p.ingredients ? (
        <Section title="Ingredients">
          <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 22 }}>{p.ingredients}</Text>
        </Section>
      ) : null}

      <View className="mt-group gap-stack px-margin">
        <Button variant="tinted" onPress={() => onShare(p)}>
          Share this score
        </Button>
        <Text className="text-center text-[13px] text-muted-foreground">Barcode {p.barcode}</Text>
      </View>
    </View>
  );
}
