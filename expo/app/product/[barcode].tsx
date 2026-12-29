import { Image } from "expo-image";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IrishBadge } from "@/components/IrishBadge";
import { LabelPhotos } from "@/components/LabelPhotos";
import { Flag, FoodBreakdown, IngredientTally, WhyScore } from "@/components/ProductBreakdown";
import { ProductThumb } from "@/components/ProductRow";
import { SwapRow } from "@/components/SwapCard";
import { ScoreRing } from "@/components/ScoreRing";
import { Button } from "@/components/ui/Button";
import { type GetProductOutput, type GetSwapsOutput, getProduct, getSwaps, writeProductSummary } from "@/lib/api.gen";
import { bandColor, bandInk, bandLabel } from "@/lib/bands";
import { useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { recordScan } from "@/lib/my-scans";
import { cachedProduct, rememberProduct } from "@/lib/product-cache";
import { hairline, useThemeColors } from "@/lib/theme";

type Product = NonNullable<GetProductOutput["product"]>;
type State = { status: "loading" } | { status: "failed" } | { status: "missing" } | { status: "ready"; product: Product };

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
  // Why a pack photographed just now still has no score, shown beside the offer to photograph it again.
  const [gap, setGap] = useState<string | null>(null);
  const saved = (p: Product, why: string | null) => {
    setGap(p.score === null ? why : null);
    setState({ status: "ready", product: p });
    rememberProduct(p);
    void recordScan({ barcode: p.barcode, name: p.name, brand: p.brand, imageUrl: p.imageUrl, score: p.score, band: p.band });
  };

  useEffect(() => {
    let live = true;
    // A product opened before on this phone shows at once; the fresh copy replaces it when it lands.
    let shown = false;
    setState({ status: "loading" });
    setSwaps(null);
    setGap(null);
    void cachedProduct(barcode).then((saved) => {
      if (!live || !saved) return;
      shown = true;
      setState((s) => (s.status === "loading" ? { status: "ready", product: saved } : s));
    });
    getProduct({ barcode, ...(scanned === "1" ? { scanned: true } : {}) })
      .then((r) => {
        if (!live) return;
        if (!r.product) {
          if (r.reason === "network_error" && shown) return;
          setState(r.reason === "network_error" ? { status: "failed" } : { status: "missing" });
          return;
        }
        const p = r.product;
        setState({ status: "ready", product: p });
        rememberProduct(p);
        // Only a scan is kept in "Your scans"; opening a swap or an old scan is not one.
        if (scanned === "1") void recordScan({ barcode: p.barcode, name: p.name, brand: p.brand, imageUrl: p.imageUrl, score: p.score, band: p.band });
      })
      .catch(() => live && !shown && setState({ status: "failed" }));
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

  // A food with no summary yet has one written and saved the first time it is opened.
  const needsSummary =
    state.status === "ready" && state.product.kind === "food" && state.product.score !== null && !state.product.summary
      ? state.product.barcode
      : null;
  const [writing, setWriting] = useState(false);
  useEffect(() => {
    if (!needsSummary || !userId) return;
    let live = true;
    setWriting(true);
    writeProductSummary({ barcode: needsSummary })
      .then((r) => {
        if (!live || !r.summary) return;
        const summary = r.summary;
        setState((s) => {
          if (s.status !== "ready" || s.product.barcode !== needsSummary) return s;
          const product = { ...s.product, summary };
          rememberProduct(product);
          return { status: "ready", product };
        });
      })
      .catch(() => {})
      .finally(() => live && setWriting(false));
    return () => {
      live = false;
    };
  }, [needsSummary, userId]);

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
          // Solid on the phone too: a clear bar let scrolled text run behind Back and the clock.
          headerStyle: { backgroundColor: c.background },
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
            <Text className="text-[17px] text-muted-foreground">No label is on file for this barcode yet.</Text>
            <LabelPhotos barcode={barcode} onSaved={saved} />
            <Button variant="ghost" onPress={() => router.back()}>Scan another</Button>
            <Text className="text-center text-[13px] text-muted-foreground">Barcode {barcode}</Text>
          </View>
        ) : (
          <Ready
            product={state.product}
            swaps={swaps}
            onShare={share}
            gap={gap}
            writing={writing}
            onSaved={saved}
          />
        )}
      </ScrollView>
    </>
  );
}

/** One clear pick, as the site leads with: the best swap, how much better it is, and the way to the rest. */
function BetterSwap({ barcode, data }: { barcode: string; data: GetSwapsOutput }) {
  const best = data.swaps[0];
  // Nothing better to suggest: say nothing rather than show an empty section.
  if (!best) return null;
  return (
    <View className="mt-group px-margin">
      <View className="mb-stack flex-row items-center justify-between gap-item">
        <Text accessibilityRole="header" className="flex-1 text-[22px] font-bold text-foreground">
          Better swap
        </Text>
        {data.total > 1 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="See more better swaps"
            onPress={() => router.push({ pathname: "/alternatives/[barcode]", params: { barcode } })}
            className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
          >
            <Text className="text-[15px] font-bold text-primary underline">See all {data.total}</Text>
          </Pressable>
        ) : null}
      </View>
      <SwapRow swap={best} onCard than="this one" />
    </View>
  );
}

function Ready({
  product: p,
  swaps,
  onShare,
  gap,
  writing,
  onSaved,
}: {
  product: Product;
  swaps: GetSwapsOutput | null;
  onShare: (p: Product) => void;
  gap: string | null;
  /** The summary is being written for the first time. */
  writing: boolean;
  onSaved: (p: Product, why: string | null) => void;
}) {
  // A copy kept on the phone by an older version, or an older server, carries none of these.
  const breakdown = p.breakdown ?? null;
  const tally = p.tally ?? null;
  const why = p.why ?? null;
  const brand = p.brand && !p.name.toLowerCase().includes(p.brand.toLowerCase()) ? p.brand : null;
  return (
    <View>
      <View className="flex-row items-center gap-item px-margin">
        <ProductThumb uri={p.imageUrl} size={64} />
        <View className="flex-1 gap-inline">
          <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground" style={{ lineHeight: 27 }}>
            {p.name}
          </Text>
          {brand ? <Text className="text-[15px] text-muted-foreground">{brand}</Text> : null}
          {p.irish ? <IrishBadge /> : null}
        </View>
      </View>

      <View className="mx-margin mt-inset flex-row items-center gap-inset rounded-card border border-border bg-card p-inset">
        <ScoreRing score={p.score} band={p.band} size={112} />
        <View className="flex-1 gap-inline">
          <Text className="text-[13px] font-bold uppercase text-muted-foreground" style={{ letterSpacing: 1.6 }}>
            Sláinte Score
          </Text>
          <View className="self-start rounded-full px-[12px] py-[4px]" style={{ backgroundColor: bandColor(p.band) }}>
            <Text style={{ color: bandInk(p.band), fontSize: 15, fontWeight: "800" }}>{bandLabel(p.band)}</Text>
          </View>
          {p.score === null ? (
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
              There is not enough label information on file to score this product yet.
            </Text>
          ) : p.headline ? (
            <Text className="text-[17px] font-semibold text-foreground" style={{ lineHeight: 23 }}>
              {p.headline}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Medicines are never scored, so no photo is asked for. */}
      {p.score === null && p.kind !== "care" ? (
        <View className="mt-inset px-margin">
          <LabelPhotos barcode={p.barcode} known note={gap} onSaved={onSaved} />
        </View>
      ) : null}

      {breakdown ? (
        <FoodBreakdown breakdown={breakdown} summary={p.summary} writing={writing} flagged={p.flagged} />
      ) : p.summary ? (
        <View className="mx-margin mt-inset rounded-card bg-muted p-inset">
          <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
            {p.summary}
          </Text>
        </View>
      ) : null}

      {tally ? (
        <IngredientTally tally={tally} flagged={p.flagged} />
      ) : !breakdown && p.flagged.length > 0 ? (
        <Section title="Worth knowing">
          {p.flagged.map((f, i) => (
            <Flag key={`${f.name}-${i}`} flag={f} />
          ))}
        </Section>
      ) : null}

      {why ? <WhyScore why={why} /> : null}

      {swaps ? <BetterSwap barcode={p.barcode} data={swaps} /> : null}

      {!breakdown && p.nutritionPer100.length > 0 ? (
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
          {p.score === null ? "Share this product" : "Share this score"}
        </Button>
        <Text className="text-center text-[13px] text-muted-foreground">Barcode {p.barcode}</Text>
      </View>
    </View>
  );
}
