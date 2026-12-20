import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { bandColor, bandInk } from "@/lib/bands";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

const SHOPS = [
  ["Dunnes Stores", "Tesco"],
  ["SuperValu", "Aldi"],
  ["Boots", "Amazon"],
];

// The shops that will open inside Sláinte. None of them is active yet, so the tiles are not buttons,
// and the Browse Web bar is a picture of what is coming, not a control.
export default function ShopsScreen() {
  const pad = useTabInsets();
  const c = useThemeColors();
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingTop: pad.top + 32, paddingBottom: pad.bottom + 32 }}
    >
      <ScreenTitle title="My Shops" lead="Your usual shops, inside Sláinte." />
      <View className="mx-margin gap-item">
        {SHOPS.map((row) => (
          <View key={row[0]} className="flex-row gap-item">
            {row.map((shop) => (
              <View
                key={shop}
                accessible
                accessibilityLabel={`${shop}, coming soon`}
                className="min-h-[104px] flex-1 items-center justify-center gap-stack rounded-card border border-border bg-card p-inset"
              >
                <Text
                  className="text-center text-[20px] font-extrabold text-foreground"
                  style={{ letterSpacing: -0.3, lineHeight: 24 }}
                  numberOfLines={2}
                >
                  {shop}
                </Text>
                <Text className="text-center text-[13px] text-muted-foreground">Coming soon</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View className="mx-margin mt-group gap-item rounded-card border border-border bg-card p-margin">
        <View className="gap-inline">
          <Text accessibilityRole="header" className="text-[20px] font-extrabold text-foreground" style={{ lineHeight: 25 }}>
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
            <Text style={{ fontSize: 16, fontWeight: "800", color: bandInk("Bad"), fontVariant: ["tabular-nums"] }}>24/100</Text>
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
          <SymbolView {...symbolProps("arrow.up.right.square", { android: "open_in_new" })} tintColor={c.foreground} size={20} />
          <Text className="flex-1 text-[17px] font-semibold text-foreground">Browse Web</Text>
          <Text className="text-[13px] text-muted-foreground">Coming soon</Text>
        </View>
      </View>
    </ScrollView>
  );
}
