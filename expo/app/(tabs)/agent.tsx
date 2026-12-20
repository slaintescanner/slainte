import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { SymbolView } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

// A still picture of one exchange, so people can see what the assistant will do. Nothing in it can be tapped
// or typed into, and it is labelled as an example, so it never passes for a working chat.
const EXAMPLE_ITEMS = [
  "Flahavan's Organic Oats",
  "Killowen Strawberry Yoghurt",
  "Dunnes Snack Crackers",
];

function ExampleChat() {
  const c = useThemeColors();
  return (
    <View
      className="mx-margin mt-group gap-item"
      pointerEvents="none"
      accessible
      accessibilityLabel="Example of what the assistant will do. You ask it to plan your Dunnes shop and suggest one swap. It answers with a shopping list from your scans, a crackers swap from 24 to 53, and a way to save the list."
    >
      <Text
        className="text-[13px] font-bold uppercase text-muted-foreground"
        style={{ letterSpacing: 1.4 }}
      >
        What it will do
      </Text>
      <View className="ml-[32px] self-end rounded-[20px] bg-secondary px-[16px] py-[12px]">
        <Text
          className="text-[16px] font-semibold text-secondary-foreground"
          style={{ lineHeight: 22 }}
        >
          Can you plan my Dunnes shop and suggest one swap?
        </Text>
      </View>
      <View className="gap-item rounded-card border border-border bg-card p-margin">
        <View className="flex-row items-center gap-[6px]">
          <SymbolView
            {...symbolProps("sparkles", { android: "auto_awesome" })}
            tintColor={c.primary}
            size={16}
          />
          <Text className="flex-1 text-[15px] font-extrabold text-primary">Sláinte</Text>
        </View>
        <Text className="text-[16px] text-foreground" style={{ lineHeight: 22 }}>
          Here's a start based on your scans.
        </Text>
        <View>
          {EXAMPLE_ITEMS.map((item, i) => (
            <View
              key={item}
              className={`min-h-[44px] flex-row items-center gap-[12px] ${i > 0 ? "border-t border-border" : ""}`}
            >
              <View className="h-[18px] w-[18px] rounded-[5px] border border-muted-foreground" />
              <Text className="flex-1 text-[16px] text-foreground">{item}</Text>
            </View>
          ))}
        </View>
        <View className="rounded-[14px] bg-secondary px-[14px] py-[12px]">
          <Text className="text-[15px] font-bold text-secondary-foreground">
            Crackers swap: 24 → 53
          </Text>
        </View>
        <View className="min-h-[44px] items-center justify-center rounded-full bg-primary px-[16px]">
          <Text className="text-[15px] font-bold text-primary-foreground">Save shopping list</Text>
        </View>
      </View>
      <Text className="text-center text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
        This is an example. The products and scores are for show.
      </Text>
    </View>
  );
}

// The assistant has no phone version yet, so this says so plainly instead of showing a chat that cannot answer.
export default function AgentScreen() {
  const pad = useTabInsets();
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
      <ScreenTitle title="Ask Sláinte" lead="Ask about a scan or plan your weekly shop." />
      <View className="mx-margin items-center gap-item rounded-card bg-card p-margin">
        <View className="rounded-full bg-[#fa8615]/15 px-[12px] py-[5px]">
          <Text
            className="text-[13px] font-extrabold uppercase text-[#a85300] dark:text-[#ffb46b]"
            style={{ letterSpacing: 1.6 }}
          >
            Coming soon
          </Text>
        </View>
        <Text className="text-center text-[17px] text-foreground" style={{ lineHeight: 23 }}>
          The assistant is not in the app yet. When it is ready, it will open here.
        </Text>
        <Button variant="tinted" className="rounded-full" onPress={() => router.navigate("/scan")}>
          Scan a product
        </Button>
      </View>
      <ExampleChat />
    </ScrollView>
  );
}
