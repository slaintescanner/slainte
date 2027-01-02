import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IrishBadge } from "@/components/IrishBadge";
import { ProductThumb } from "@/components/ProductRow";
import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { type GetSwapsOutput, getSwaps } from "@/lib/api.gen";
import { bandColor, bandLabel } from "@/lib/bands";
import { readable, useColumns } from "@/lib/layout";
import { space, useThemeColors } from "@/lib/theme";

type State = { status: "loading" } | { status: "failed" } | { status: "ready"; data: GetSwapsOutput };

// The site's "Better alternatives" page: every swap in a grid.
export default function AlternativesScreen() {
  // Opened from a shop, the list keeps to what that shop sells.
  const { barcode, shop, shopName } = useLocalSearchParams<{ barcode: string; shop?: string; shopName?: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { columns, width } = useColumns(150);
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ status: "loading" });
    getSwaps(shop ? { barcode, shop } : { barcode })
      .then((data) => live && setState({ status: "ready", data }))
      .catch(() => live && setState({ status: "failed" }));
    return () => {
      live = false;
    };
  }, [barcode, shop, attempt]);

  const data = state.status === "ready" ? state.data : null;
  const more = data && !data.isMember && data.total > data.swaps.length ? data.total : null;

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
      <FlatList
        key={columns}
        numColumns={columns}
        className="bg-background"
        data={data?.swaps ?? []}
        keyExtractor={(s) => s.barcode}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
        columnWrapperStyle={columns > 1 ? { gap: space.item, paddingHorizontal: space.margin } : undefined}
        ListHeaderComponent={<ScreenTitle title="Better alternatives" lead={shopName ? `Better-scoring choices to look for in ${shopName}.` : "Better-scoring choices for the product you scanned."} />}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, score ${item.score ?? ""}, ${bandLabel(item.band)}`}
            onPress={() => router.push({ pathname: "/product/[barcode]", params: { barcode: item.barcode } })}
            className="mb-item items-center gap-stack rounded-[22px] bg-card p-item active:bg-secondary"
            style={{ width: Math.min(width, 260) }}
          >
            <ProductThumb uri={item.imageUrl} size={96} />
            {item.brand ? (
              <Text className="text-center text-[13px] font-semibold text-muted-foreground" numberOfLines={1}>
                {item.brand}
              </Text>
            ) : null}
            <Text className="text-center text-[15px] font-bold text-primary" numberOfLines={3}>
              {item.name}
            </Text>
            {item.irish ? <IrishBadge /> : null}
            <Text style={{ fontSize: 22, lineHeight: 28, fontWeight: "800", color: bandColor(item.band), fontVariant: ["tabular-nums"] }}>{item.score}</Text>
            <Text className="text-[13px] font-bold" style={{ color: bandColor(item.band) }}>
              {bandLabel(item.band)}
            </Text>
            {item.reasons
              .filter((r) => r.includes("versus"))
              .map((r) => (
                <Text key={r} className="text-center text-[13px] text-muted-foreground">
                  {r}
                </Text>
              ))}
            {item.cautions.map((r) => (
              <Text key={r} className="text-center text-[13px] font-semibold text-[#a85300] dark:text-[#ffb46b]">
                {r}
              </Text>
            ))}
          </Pressable>
        )}
        ListFooterComponent={
          more ? (
            <View className="items-center gap-item px-margin pt-inset">
              <Text className="text-center text-[15px] text-muted-foreground">Sláinte+ members see all {more} alternatives.</Text>
              <Button variant="tinted" className="min-h-[48px] rounded-full px-[24px]" onPress={() => router.push("/plus")}>
                See Sláinte+
              </Button>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          state.status === "loading" ? (
            <View className="flex-row gap-item px-margin">
              <View className="h-[200px] flex-1 rounded-[22px] bg-muted" />
              <View className="h-[200px] flex-1 rounded-[22px] bg-muted" />
            </View>
          ) : state.status === "failed" ? (
            <View className="items-center gap-item px-margin">
              <Text className="text-center text-[17px] text-foreground">Your alternatives could not be loaded.</Text>
              <Button variant="tinted" onPress={() => setAttempt((n) => n + 1)}>
                Try again
              </Button>
            </View>
          ) : (
            <Text className="px-margin text-center text-[17px] text-muted-foreground">No better match in our catalogue yet.</Text>
          )
        }
      />
    </>
  );
}
