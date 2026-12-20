import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type ShopPage, ShopWeb, type ShopWebHandle, shopWebAvailable } from "@/components/ShopWeb";
import { getProduct, getShopPage } from "@/lib/api.gen";
import { type Band, bandColor, bandInk } from "@/lib/bands";
import { siteLabel } from "@/lib/shop-address";
import { shopById } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { barShadow } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

// One shop's own website inside Sláinte. The site is not changed: Sláinte adds only the top bar
// and the floating bubble. The bubble shows a score only when the open page is already linked to a
// product in the catalogue; every other page says "Check product".
type Match = {
  barcode: string;
  score: number;
  band: Band | null;
  name: string;
  brand: string | null;
  imageUrl: string | null;
};
export default function ShopBrowser() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shop = shopById(id);
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const web = useRef<ShopWebHandle>(null);
  const first = shop ? shop.start : "";
  const [page, setPage] = useState<ShopPage>({
    url: first,
    canGoBack: false,
    loading: shopWebAvailable,
  });
  const [match, setMatch] = useState<Match | null>(null);
  const [looking, setLooking] = useState(true);

  // Ask which product the open page is, a moment after the address settles. Any failure leaves "Check product".
  const address = page.url.split("#")[0] ?? "";
  useEffect(() => {
    setMatch(null);
    setLooking(true);
    if (!/^https?:/i.test(address)) {
      setLooking(false);
      return;
    }
    let stale = false;
    const timer = setTimeout(async () => {
      try {
        const { barcode } = await getShopPage({ url: address });
        if (!barcode || stale) return;
        const { product } = await getProduct({ barcode });
        if (stale || !product || product.score === null) return;
        setMatch({
          barcode,
          score: product.score,
          band: product.band,
          name: product.name,
          brand: product.brand,
          imageUrl: product.imageUrl,
        });
      } catch {
        // No score rather than a wrong one.
      } finally {
        if (!stale) setLooking(false);
      }
    }, 400);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [address]);

  const leave = () => (router.canGoBack() ? router.back() : router.replace("/shops"));

  if (!shop) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-margin">
        <Text className="text-center text-[17px] text-foreground">That shop isn’t in Sláinte.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={leave}
          className="min-h-[44px] justify-center px-inset active:opacity-60"
        >
          <Text className="text-[17px] font-semibold text-primary">Back to My Shops</Text>
        </Pressable>
      </View>
    );
  }

  const icon = "h-[44px] w-[44px] items-center justify-center active:opacity-60";
  return (
    <View className="flex-1 bg-background">
      <View
        className="flex-row items-center border-b border-border bg-background px-[4px] pb-[4px]"
        style={{ paddingTop: insets.top + 4 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          className={icon}
          onPress={() => (page.canGoBack ? web.current?.goBack() : leave())}
        >
          <SymbolView
            {...symbolProps("chevron.left", { android: "chevron_left" })}
            tintColor={c.foreground}
            size={22}
          />
        </Pressable>
        <View className="mx-[4px] min-h-[36px] flex-1 justify-center rounded-full bg-muted px-inset">
          <Text
            accessibilityLabel={`Website address, ${siteLabel(page.url) || siteLabel(shop.url)}`}
            numberOfLines={1}
            className="text-center text-[15px] text-foreground"
          >
            {siteLabel(page.url) || siteLabel(shop.url)}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Refresh"
          accessibilityState={{ disabled: !shopWebAvailable }}
          disabled={!shopWebAvailable}
          className={`${icon} ${shopWebAvailable ? "" : "opacity-40"}`}
          onPress={() => web.current?.reload()}
        >
          {page.loading ? (
            <ActivityIndicator color={c.mutedForeground} />
          ) : (
            <SymbolView
              {...symbolProps("arrow.clockwise", { android: "refresh" })}
              tintColor={c.foreground}
              size={20}
            />
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          className={icon}
          onPress={leave}
        >
          <SymbolView
            {...symbolProps("xmark", { android: "close" })}
            tintColor={c.foreground}
            size={20}
          />
        </Pressable>
      </View>

      {shopWebAvailable ? (
        <ShopWeb ref={web} url={first} onPage={setPage} />
      ) : (
        <PreviewStandIn shop={shop.name} match={match} looking={looking} />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          match
            ? `Sláinte Score ${match.score} out of 100${match.band ? `, ${match.band}` : ""}`
            : "Sláinte, check product"
        }
        onPress={() =>
          router.push({
            pathname: "/shop-check",
            params: match ? { shop: shop.name, barcode: match.barcode } : { shop: shop.name },
          })
        }
        className={`absolute right-[16px] min-h-[48px] flex-row items-center gap-stack rounded-full px-inset active:opacity-80 ${match ? "" : "bg-primary"}`}
        style={{
          bottom: insets.bottom + 20,
          ...barShadow,
          ...(match ? { backgroundColor: bandColor(match.band) } : null),
        }}
      >
        <SymbolView
          {...symbolProps("sparkles", { android: "auto_awesome" })}
          tintColor={match ? bandInk(match.band) : c.primaryForeground}
          size={18}
        />
        {match ? (
          <View>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "800",
                letterSpacing: 1,
                color: bandInk(match.band),
              }}
            >
              SLÁINTE
            </Text>
            <Text
              style={{
                fontSize: 17,
                fontWeight: "800",
                color: bandInk(match.band),
                fontVariant: ["tabular-nums"],
              }}
            >
              {match.score}/100
            </Text>
          </View>
        ) : (
          <View>
            <Text
              className="text-[11px] font-extrabold uppercase text-primary-foreground"
              style={{ letterSpacing: 1 }}
            >
              Sláinte
            </Text>
            <Text className="text-[15px] font-bold text-primary-foreground">Check product</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

// Quick view and older installs cannot show another website, so they show the product this page
// is tied to instead, clearly marked as a stand-in. The real shop page only appears on the phone.
function PreviewStandIn({
  shop,
  match,
  looking,
}: {
  shop: string;
  match: Match | null;
  looking: boolean;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-group bg-background px-margin">
      {looking ? (
        <View className="items-center gap-item">
          <View className="h-[200px] w-[200px] rounded-2xl bg-muted" />
          <View className="h-[20px] w-[220px] rounded-full bg-muted" />
        </View>
      ) : match ? (
        <View className="items-center gap-item">
          {match.imageUrl ? (
            <View className="h-[200px] w-[200px] overflow-hidden rounded-2xl bg-white p-[12px]">
              <Image
                source={{ uri: match.imageUrl }}
                contentFit="contain"
                accessibilityLabel={match.name}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
          <View className="items-center gap-inline">
            <Text
              accessibilityRole="header"
              className="text-center text-[20px] font-extrabold text-foreground"
              style={{ lineHeight: 25 }}
            >
              {match.name}
            </Text>
            {match.brand ? (
              <Text className="text-center text-[15px] text-muted-foreground">{match.brand}</Text>
            ) : null}
          </View>
        </View>
      ) : null}
      <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {match
          ? `On a phone, this product’s page on the ${shop} website shows here. This preview can’t display other websites.`
          : `On a phone, the ${shop} website shows here. This preview can’t display other websites.`}
      </Text>
    </View>
  );
}
