import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { bandColor, bandInk } from "@/lib/bands";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

// Each shop's own logo, unaltered, on a white plate so it reads the same in light and dark.
// width / height of each file, so every logo is drawn at its true shape.
const SHOPS = [
  [
    {
      name: "Dunnes Stores",
      logo: require("../../assets/shops/dunnes.svg"),
      ratio: 581.51 / 171.74,
    },
    { name: "Tesco", logo: require("../../assets/shops/tesco.svg"), ratio: 678 / 192.46 },
  ],
  [
    {
      name: "SuperValu",
      logo: require("../../assets/shops/supervalu.svg"),
      ratio: 591.58 / 132.01,
    },
    { name: "Aldi", logo: require("../../assets/shops/aldi.svg"), ratio: 82.4 / 98.9 },
  ],
  [
    { name: "Boots", logo: require("../../assets/shops/boots.svg"), ratio: 250 / 133 },
    { name: "Amazon", logo: require("../../assets/shops/amazon.svg"), ratio: 603 / 182 },
  ],
];
const PLATE = { width: 120, height: 44 };

// The shops that will open inside Sláinte. None of them is active yet, so the tiles are not buttons,
// and the Browse Web bar is a picture of what is coming, not a control.
export default function ShopsScreen() {
  const pad = useTabInsets();
  const c = useThemeColors();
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
      <View className="mx-margin gap-item">
        {SHOPS.map((row) => (
          <View key={row[0].name} className="flex-row gap-item">
            {row.map((shop) => {
              const h = Math.min(PLATE.height, PLATE.width / shop.ratio);
              return (
                <View
                  key={shop.name}
                  accessible
                  accessibilityLabel={`${shop.name}, coming soon`}
                  className="min-h-[116px] flex-1 items-center justify-center gap-stack rounded-card border border-border bg-card p-item"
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
                  <Text className="text-center text-[13px] text-muted-foreground">Coming soon</Text>
                </View>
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
        <View
          accessible
          accessibilityLabel="Browse Web, coming soon"
          className="min-h-[52px] flex-row items-center gap-item rounded-full border border-primary px-inset opacity-60"
        >
          <SymbolView
            {...symbolProps("arrow.up.right.square", { android: "open_in_new" })}
            tintColor={c.foreground}
            size={20}
          />
          <Text className="flex-1 text-[17px] font-semibold text-foreground">Browse Web</Text>
          <Text className="text-[13px] text-muted-foreground">Coming soon</Text>
        </View>
      </View>
    </ScrollView>
  );
}
