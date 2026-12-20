import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  type ShopPage,
  type ShopPageDetails,
  ShopWeb,
  type ShopWebHandle,
  shopWebAvailable,
} from "@/components/ShopWeb";
import { getProduct, getShopPage, scoreShopPage, type ScoreShopPageOutput } from "@/lib/api.gen";
import { bandColor, bandInk } from "@/lib/bands";
import { siteLabel } from "@/lib/shop-address";
import { setShopResult, type ShopResult } from "@/lib/shop-result";
import { shopById } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { barShadow } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

// One shop's own website inside Sláinte. The site is not changed: Sláinte adds only the top bar
// and the floating bubble. Every product page is scored as it opens: from the catalogue when the
// page is a product Sláinte already holds, otherwise from the ingredients and nutrition the page
// itself states. A page that states neither says "Check product"; no score is ever guessed.
const samePage = (a: string, b: string) => a.split(/[?#]/)[0] === b.split(/[?#]/)[0];

function toResult(r: ScoreShopPageOutput): ShopResult | null {
  if (r.status !== "scored" || r.score === null || !r.name) return null;
  return {
    barcode: r.barcode,
    fromPage: r.basis === "page",
    score: r.score,
    band: r.band,
    name: r.name,
    brand: r.brand,
    imageUrl: r.imageUrl,
    headline: r.headline,
    summary: r.summary,
    swap: r.swap,
  };
}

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
  const [match, setMatch] = useState<ShopResult | null>(null);
  const [looking, setLooking] = useState(true);
  const loading = useRef(page.loading);
  loading.current = page.loading;
  const details = useRef<((d: ShopPageDetails) => void) | null>(null);

  // Score the open page a moment after the address settles. Any failure leaves "Check product".
  const address = page.url.split("#")[0] ?? "";
  useEffect(() => {
    setMatch(null);
    setShopResult(null);
    setLooking(true);
    if (!/^https?:/i.test(address)) {
      setLooking(false);
      return;
    }
    let stale = false;
    const show = (result: ShopResult | null) => {
      if (stale) return;
      setMatch(result);
      setShopResult(result);
    };
    // What the page itself states, once it has finished loading; null when it never answers.
    const readPage = () =>
      new Promise<ShopPageDetails | null>((resolve) => {
        let asked = 0;
        const started = Date.now();
        const poll = setInterval(() => {
          const waited = Date.now() - started;
          if (stale || waited > 12000) {
            clearInterval(poll);
            resolve(null);
          } else if (!loading.current && (asked === 0 || (asked === 1 && waited > 6000))) {
            asked += 1;
            web.current?.readDetails();
          }
        }, 200);
        details.current = (d) => {
          if (!samePage(d.url, address)) return;
          clearInterval(poll);
          resolve(d);
        };
      });
    const timer = setTimeout(async () => {
      try {
        let answer = await scoreShopPage({ url: address });
        if (!stale && answer.status === "unscored" && shopWebAvailable) {
          const d = await readPage();
          if (d && !stale) {
            answer = await scoreShopPage({
              url: address,
              name: d.name.slice(0, 400),
              brand: d.brand.slice(0, 200),
              gtins: d.gtins.slice(0, 8).map((g) => g.slice(0, 40)),
              text: d.text.slice(0, 60000),
            });
          }
        }
        show(toResult(answer));
      } catch {
        // An older server only knows linked pages: fall back to those. No score rather than a wrong one.
        try {
          const { barcode } = await getShopPage({ url: address });
          const product = barcode ? (await getProduct({ barcode })).product : null;
          if (barcode && product && product.score !== null) {
            show({
              barcode,
              fromPage: false,
              score: product.score,
              band: product.band,
              name: product.name,
              brand: product.brand,
              imageUrl: product.imageUrl,
              headline: product.headline,
              summary: product.summary,
              swap: null,
            });
          }
        } catch {
          // Leaves "Check product".
        }
      } finally {
        if (!stale) setLooking(false);
      }
    }, 400);
    return () => {
      stale = true;
      clearTimeout(timer);
      details.current = null;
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
        <ShopWeb ref={web} url={first} onPage={setPage} onDetails={(d) => details.current?.(d)} />
      ) : (
        <PreviewStandIn shop={shop.name} match={match} looking={looking} />
      )}

      {match?.swap ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Better alternative, ${match.swap.name}, score ${match.swap.score ?? ""}`}
          onPress={() => router.push({ pathname: "/shop-check", params: { shop: shop.name } })}
          className="absolute right-[16px] min-h-[44px] flex-row items-center gap-stack rounded-full border border-border bg-card px-inset active:opacity-80"
          style={{ bottom: insets.bottom + 20 + 56, ...barShadow }}
        >
          <Text className="text-[13px] font-bold text-foreground">Better pick</Text>
          <View
            className="min-w-[32px] items-center rounded-full px-[8px] py-[2px]"
            style={{ backgroundColor: bandColor(match.swap.band) }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "800",
                color: bandInk(match.swap.band),
                fontVariant: ["tabular-nums"],
              }}
            >
              {match.swap.score}
            </Text>
          </View>
        </Pressable>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          match
            ? `Sláinte Score ${match.score} out of 100${match.band && match.band !== "__unknown__" ? `, ${match.band}` : ""}${match.swap ? ", better alternative available" : ""}`
            : looking
              ? "Sláinte, scoring this product"
              : "Sláinte, check product"
        }
        onPress={() => router.push({ pathname: "/shop-check", params: { shop: shop.name } })}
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
            <Text className="text-[15px] font-bold text-primary-foreground">
              {looking ? "Scoring…" : "Check product"}
            </Text>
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
  match: ShopResult | null;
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
