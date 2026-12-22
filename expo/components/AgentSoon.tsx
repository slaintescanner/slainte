import { BlurView } from "expo-blur";
import { SymbolView } from "expo-symbols";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/AppTabBar";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

// A picture of the chat, never a real one: nothing here is sent or loaded.
const SAMPLE: { mine: boolean; text: string }[] = [
  { mine: true, text: "Make me a SuperValu list for five high protein lunches" },
  { mine: false, text: "SuperValu list (8 items)\nChicken breast pieces (74)\nChickpeas (91)\nGreek yogurt (78)\nWholemeal wraps\nCherry tomatoes" },
  { mine: true, text: "How much protein should I eat a day?" },
  { mine: false, text: "For your weight and training, aim for 130 to 175 g a day, spread over three or four meals." },
];

/** The Agent tab while the agent is switched off: the chat blurred behind a Coming soon note. */
export function AgentSoon() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  const c = useThemeColors();
  return (
    <View className="flex-1 bg-background" style={readable}>
      <View className="px-margin pb-item" style={{ paddingTop: insets.top + 12 }}>
        <Text accessibilityRole="header" className="min-h-[44px] text-[28px] font-extrabold text-primary" style={{ letterSpacing: -0.4 }}>
          Ask Sláinte
        </Text>
      </View>
      <View className="flex-1">
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="flex-1" style={{ opacity: 0.5 }}>
          {SAMPLE.map((m) => (
            <View key={m.text} className={`px-margin py-[6px] ${m.mine ? "items-end" : "items-start"}`}>
              <View className={`max-w-[88%] rounded-[20px] px-[16px] py-[12px] ${m.mine ? "bg-secondary" : "border border-border bg-card"}`}>
                <Text
                  className={`text-[16px] ${m.mine ? "font-semibold text-secondary-foreground" : "text-foreground"}`}
                  style={{ lineHeight: 22 }}
                >
                  {m.text}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <BlurView intensity={28} tint="default" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { paddingBottom: clearance }]} className="items-center justify-center px-margin">
          <View className="items-center gap-stack rounded-card border border-border bg-card p-margin">
            <SymbolView {...symbolProps("sparkles", { android: "auto_awesome" })} tintColor={c.primary} size={28} />
            <Text className="text-center text-[20px] font-extrabold text-foreground">Coming soon</Text>
            <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
              The assistant is being finished. It will open here when it is ready.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
