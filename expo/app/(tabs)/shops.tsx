import { ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tab-insets";

const SHOPS = [
  ["Dunnes", "Tesco"],
  ["SuperValu", "Aldi"],
];

// The shops that will open inside Sláinte. None of them is active yet, so the tiles are not buttons.
export default function ShopsScreen() {
  const pad = useTabInsets();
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
                className="min-h-[96px] flex-1 justify-center gap-inline rounded-card bg-muted p-inset"
              >
                <Text className="text-[17px] font-bold text-muted-foreground">{shop}</Text>
                <Text className="text-[13px] text-muted-foreground">Coming soon</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
      <View className="mx-margin mt-group gap-stack rounded-card bg-card p-inset">
        <Text accessibilityRole="header" className="text-[17px] font-bold text-foreground">
          What’s coming
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          Open a product to see its Sláinte score and a better swap from the same shop.
        </Text>
      </View>
    </ScrollView>
  );
}
