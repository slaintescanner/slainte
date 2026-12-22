import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/AppTabBar";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

// Examples only, shown as plain labels: nothing here is tappable, sent or loaded.
const PROMPTS = [
  "Plan a week of high-protein lunches",
  "Swap my lowest-scoring snacks for better ones",
  "Build a shopping list for a 5-day workout week",
];

/** The Agent tab while the agent is switched off: the website's Coming soon card, with no chat behind it. */
export function AgentSoon() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const c = useThemeColors();
  return (
    <ScrollView
      className="flex-1 bg-background"
      style={readable}
      contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: clearance + 24 }}
    >
      <View className="px-margin">
        <Text accessibilityRole="header" className="text-center text-[28px] font-extrabold text-primary" style={{ letterSpacing: -0.4 }}>
          Ask Sláinte
        </Text>
        <Text className="pt-inline text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
          Meal plans, shopping lists and product questions, built on your scans.
        </Text>
        <View className="mt-margin items-center rounded-card border border-border bg-card p-margin">
          <View className="rounded-full bg-orange-100 px-[14px] py-[6px] dark:bg-orange-950">
            <Text className="text-[12px] font-extrabold text-orange-600 dark:text-orange-400" style={{ letterSpacing: 2.4 }}>
              COMING SOON
            </Text>
          </View>
          <Text className="pt-item text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
            The assistant is still being finished. It isn't answering yet.
          </Text>
          <View className="items-center gap-item pt-margin">
            {PROMPTS.map((p) => (
              <View key={p} className="rounded-full border border-border bg-background px-[16px] py-[10px]">
                <Text className="text-center text-[15px] font-bold text-muted-foreground">{p}</Text>
              </View>
            ))}
          </View>
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="flex-row items-center gap-item self-stretch pt-margin"
            style={{ opacity: 0.5 }}
          >
            <View className="min-h-[48px] flex-1 justify-center rounded-full border border-border bg-background px-[18px]">
              <Text numberOfLines={1} className="text-[15px] text-muted-foreground">
                Ask about food, plans or products
              </Text>
            </View>
            <View className="h-[48px] w-[48px] items-center justify-center rounded-full bg-primary">
              <SymbolView {...symbolProps("paperplane", { android: "send" })} tintColor={c.primaryForeground} size={18} />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
