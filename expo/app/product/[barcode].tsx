import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, Share, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IrishBadge } from "@/components/IrishBadge";
import { LabelPhotos } from "@/components/LabelPhotos";
import { SwapCard } from "@/components/SwapCard";
import { ScoreRing } from "@/components/ScoreRing";
import { Button } from "@/components/ui/Button";
import { type GetProductOutput, type GetSwapsOutput, getProduct, getSwaps } from "@/lib/api.gen";
import { bandColor, bandInk, bandLabel } from "@/lib/bands";
import { useAccount } from "@/lib/account";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { recordScan } from "@/lib/my-scans";
import { hairline, space, useThemeColors } from "@/lib/theme";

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
  const { barcode, scanned } = useLocalSearchParams<{ barcode: string; scanned?: string }>();
  const { userId } = useAccount();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [state, setState] = useState<State>({ status: "loading" });
  const [swaps, setSwaps] = useState<GetSwapsOutput | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    setSwaps(null);
    getProduct({ barcode })
      .then((r) => {
        if (!live) return;
        if (!r.product) {
          setState(r.reason === "network_error" ? { status: "failed" } : { status: "missing" });
          return;
        }
        const p = r.product;
        setState({ status: "ready", product: p });
        // Only a scan is kept in "Your scans"; opening a swap or an old scan is not one.
        if (scanned === "1") void recordScan({ barcode: p.barcode, name: p.name, brand: p.brand, imageUrl: p.imageUrl, score: p.score, band: p.band });
      })
      .catch(() => live && setState({ status: "failed" }));
    return () => {
      live = false;
    };
  }, [barcode, scanned, attempt]);

  // Asked again when someone signs in or out, since members get the full list.
  const scoredBarcode = state.status === "ready" && state.product.score !== null ? state.product.barcode : null;
  useEffect(() => {
    if (!scoredBarcode) return;
    let live = true;
    getSwaps({ barcode: scoredBarcode })
      .then((s) => live && setSwaps(s))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [scoredBarcode, userId]);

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
          <View className="gap-item px-margin pt-inset">
            <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">Sláinte has not seen this one yet</Text>
            <Text className="text-[17px] text-muted-foreground">Photograph the label and it is scored and saved for next time.</Text>
            <LabelPhotos
              barcode={barcode}
              onSaved={(p) => {
                setState({ status: "ready", product: p });
                void recordScan({ barcode: p.barcode, name: p.name, brand: p.brand, imageUrl: p.imageUrl, score: p.score, band: p.band });
              }}
            />
            <Button variant="ghost" onPress={() => router.back()}>Scan another</Button>
            <Text className="text-center text-[13px] text-muted-foreground">Barcode {barcode}</Text>
          </View>
        ) : (
          <Ready product={state.product} swaps={swaps} onShare={share} />
        )}
      </ScrollView>
    </>
  );
}

function BetterSwaps({ barcode, data }: { barcode: string; data: GetSwapsOutput }) {
  const { width } = useWindowDimensions();
  const card = Math.min(Math.round(Math.min(width, READABLE_WIDTH) * 0.8), 320);
  if (data.swaps.length === 0) {
    return data.isMember ? (
      <View className="mx-margin mt-group items-center gap-stack rounded-[28px] bg-card p-margin">
        <Text accessibilityRole="header" className="text-[22px] font-extrabold text-primary">
          Better swaps
        </Text>
        <Text className="text-center text-[15px] text-muted-foreground">No better match in our catalogue yet.</Text>
      </View>
    ) : null;
  }
  const locked = !data.isMember && data.total > data.swaps.length;
  return (
    <View className="mt-group">
      <View className="flex-row items-center justify-between gap-item px-margin">
        <Text accessibilityRole="header" className="flex-1 text-[22px] font-extrabold text-primary">
          Better swaps
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="See more better swaps"
          onPress={() => router.push({ pathname: "/alternatives/[barcode]", params: { barcode } })}
          className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
        >
          <Text className="text-[15px] font-bold text-primary underline">See more</Text>
        </Pressable>
      </View>
      {data.shelf ? <Text className="px-margin text-[15px] text-muted-foreground">Compared with other {data.shelf.toLowerCase()}.</Text> : null}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={card + space.item}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: space.margin, paddingTop: space.inset, gap: space.item }}
      >
        {data.swaps.map((s) => (
          <SwapCard key={s.barcode} swap={s} width={card} />
        ))}
        {locked ? (
          <View className="items-center justify-center gap-item rounded-[28px] border-2 border-[#79d32f] bg-background p-margin" style={{ width: card }}>
            <Text className="text-center text-[17px] font-extrabold text-primary">Sláinte+ members see all {data.total} better options</Text>

          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

function Ready({ product: p, swaps, onShare }: { product: Product; swaps: GetSwapsOutput | null; onShare: (p: Product) => void }) {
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
          {p.irish ? <IrishBadge /> : null}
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

      {swaps ? <BetterSwaps barcode={p.barcode} data={swaps} /> : null}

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
