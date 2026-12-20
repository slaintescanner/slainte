import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type ShopPage, ShopWeb, type ShopWebHandle, shopWebAvailable } from "@/components/ShopWeb";
import { siteLabel } from "@/lib/shop-address";
import { shopById } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { barShadow } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

// One shop's own website inside Sláinte. The site is not changed: Sláinte adds only the top bar
// and the floating bubble. Products are not matched yet, so the bubble never shows a score.
export default function ShopBrowser() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shop = shopById(id);
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const web = useRef<ShopWebHandle>(null);
  const [page, setPage] = useState<ShopPage>({
    url: shop?.url ?? "",
    canGoBack: false,
    loading: shopWebAvailable,
  });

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

      <ShopWeb ref={web} url={shop.url} onPage={setPage} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sláinte, check product"
        onPress={() => router.push({ pathname: "/shop-check", params: { shop: shop.name } })}
        className="absolute right-[16px] min-h-[48px] flex-row items-center gap-stack rounded-full bg-primary px-inset active:opacity-80"
        style={{ bottom: insets.bottom + 20, ...barShadow }}
      >
        <SymbolView
          {...symbolProps("sparkles", { android: "auto_awesome" })}
          tintColor={c.primaryForeground}
          size={18}
        />
        <View>
          <Text
            className="text-[11px] font-extrabold uppercase text-primary-foreground"
            style={{ letterSpacing: 1 }}
          >
            Sláinte
          </Text>
          <Text className="text-[15px] font-bold text-primary-foreground">Check product</Text>
        </View>
      </Pressable>
    </View>
  );
}
