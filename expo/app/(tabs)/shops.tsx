import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { tick } from "@/lib/haptics";
import { bandColor, bandInk } from "@/lib/bands";
import { readable } from "@/lib/layout";
import { siteLabel } from "@/lib/shop-address";
import { useShoppingList, waitingIn } from "@/lib/shopping-list";
import { SHOPS } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { hairline, useThemeColors } from "@/lib/theme";

const ROWS = [SHOPS.slice(0, 2), SHOPS.slice(2, 4), SHOPS.slice(4, 6)];
const PLATE = { width: 120, height: 44 };

// Each tile opens that shop's own Irish website inside Sláinte. Browse Web opens the same browser on any website.
export default function ShopsScreen() {
  const pad = useTabInsets();
  const c = useThemeColors();
  const { items, refresh } = useShoppingList();
  const [menu, setMenu] = useState(false);
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{
        ...readable,
        paddingTop: pad.top + 32,
        paddingBottom: pad.bottom + 32,
      }}
    >
      <ScreenTitle title="My Shops" lead="Your usual shops, inside Sláinte." />
      {/* The menu sits beside the title, out of the way of the shops. */}
      <Pressable
        testID="shops-menu"
        accessibilityRole="button"
        accessibilityLabel="Menu"
        accessibilityState={{ expanded: menu }}
        onPress={() => {
          tick();
          setMenu((v) => !v);
        }}
        className="absolute right-[12px] h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary"
        style={{ top: pad.top + 28, zIndex: 3 }}
      >
        <SymbolView {...symbolProps("line.3.horizontal", { android: "menu", weight: "semibold" })} tintColor={c.primary} size={24} />
      </Pressable>
      {menu ? (
        <>
          {/* A tap anywhere else puts the menu away. */}
          <Pressable accessibilityLabel="Close the menu" onPress={() => setMenu(false)} className="absolute bottom-0 left-0 right-0 top-0" style={{ zIndex: 2 }} />
          <View
            className="absolute right-margin min-w-[220px] overflow-hidden rounded-[18px] border-border bg-card"
            style={{ top: pad.top + 76, zIndex: 4, borderWidth: hairline, boxShadow: "0 8px 24px rgba(0,0,0,0.14)" }}
          >
            <Pressable
              testID="shops-menu-lists"
              accessibilityRole="button"
              onPress={() => {
                setMenu(false);
                router.push("/plus/lists");
              }}
              className="min-h-[52px] flex-row items-center gap-item px-inset active:bg-secondary"
            >
              <SymbolView {...symbolProps("list.bullet", { android: "format_list_bulleted" })} tintColor={c.primary} size={20} />
              <Text className="flex-1 text-[17px] font-semibold text-foreground">Shopping lists</Text>
            </Pressable>
          </View>
        </>
      ) : null}
      <View className="mx-margin gap-item">
        {ROWS.map((row) => (
          <View key={row[0].name} className="flex-row gap-item">
            {row.map((shop) => {
              const h = Math.min(PLATE.height, PLATE.width / shop.ratio);
              const waiting = waitingIn(items, shop.id);
              return (
                <Pressable
                  key={shop.id}
                  accessibilityRole="button"
                  accessibilityLabel={waiting > 0 ? `Open ${shop.name}, ${waiting} on your list` : `Open ${shop.name}`}
                  onPress={() =>
                    router.push({ pathname: "/shop/[id]", params: waiting > 0 ? { id: shop.id, list: "1" } : { id: shop.id } })
                  }
                  className="min-h-[116px] flex-1 items-center justify-center gap-stack rounded-card border border-border bg-card p-item active:opacity-70"
                >
                  <View
                    className="w-full items-center justify-center rounded-[12px] bg-white px-[10px]"
                    style={{ height: 60 }}
                  >
                    <Image
                      source={shop.logo}
                      contentFit="contain"
                      style={{ height: h, width: h * shop.ratio }}
                    />
                  </View>
                  <Text className="text-center text-[13px] text-muted-foreground" numberOfLines={1}>
                    {siteLabel(shop.url)}
                  </Text>
                  {waiting > 0 ? (
                    <View className="absolute right-[-6px] top-[-6px] min-h-[26px] min-w-[26px] items-center justify-center rounded-full bg-primary px-[7px]">
                      <Text className="text-[13px] font-extrabold text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                        {waiting}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View className="mx-margin mt-group gap-item rounded-card border border-border bg-card p-margin">
        <View className="gap-inline">
          <Text
            accessibilityRole="header"
            className="text-[20px] font-extrabold text-foreground"
            style={{ lineHeight: 25 }}
          >
            When you open a product
          </Text>
          <Text className="text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
            A floating Sláinte score appears.
          </Text>
        </View>
        <View className="flex-row items-center gap-item">
          <View
            accessible
            accessibilityLabel="Example score, 24 out of 100"
            className="min-h-[36px] items-center justify-center rounded-full px-[14px]"
            style={{ backgroundColor: bandColor("Bad") }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "800",
                color: bandInk("Bad"),
                fontVariant: ["tabular-nums"],
              }}
            >
              24/100
            </Text>
          </View>
          <Text className="flex-1 text-[16px] text-foreground" style={{ lineHeight: 22 }}>
            Tap for the reason and a better swap.
          </Text>
        </View>
        <Text className="text-[17px] font-extrabold text-primary">Same shop. Same basket.</Text>
        <View className="h-hairline bg-border" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Browse Web"
          onPress={() => router.push("/browse")}
          className="min-h-[52px] flex-row items-center gap-item rounded-full border border-primary px-inset active:opacity-70"
        >
          <SymbolView
            {...symbolProps("arrow.up.right.square", { android: "open_in_new" })}
            tintColor={c.foreground}
            size={20}
          />
          <Text className="flex-1 text-[17px] font-semibold text-foreground">Browse Web</Text>
          <SymbolView {...symbolProps("chevron.right", { android: "chevron_right" })} tintColor={c.mutedForeground} size={16} />
        </Pressable>
      </View>
    </ScrollView>
  );
}
