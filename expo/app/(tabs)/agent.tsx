import { router } from "expo-router";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { SymbolView } from "expo-symbols";

import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

// A still picture of one exchange at a time, so people can see what the assistant will do. The question and
// its answer change every few seconds. Nothing in the exchange can be tapped or typed into, and it is labelled
// as an example, so it never passes for a working chat. Only the Pause control beside the label is live.
const EXAMPLES = [
  {
    question: "Can you plan my Dunnes shop and suggest one swap?",
    answer: "Here's a start based on your scans.",
    items: ["Flahavan's Organic Oats", "Killowen Strawberry Yoghurt", "Dunnes Snack Crackers"],
    chip: "Crackers swap: 24 → 53",
    action: "Save shopping list",
    spoken:
      "You ask it to plan your Dunnes shop and suggest one swap. It answers with a shopping list from your scans, a crackers swap from 24 to 53, and a way to save the list.",
  },
  {
    question: "How many calories do I need to consume?",
    answer: "Here's a rough daily guide from what you told me.",
    items: ["Stay the same: about 2,400 kcal", "Lose slowly: about 2,000 kcal", "Protein: about 120 g"],
    chip: "Based on your height, weight and activity",
    action: "Save my targets",
    spoken:
      "You ask how many calories you need. It answers with daily calorie guides for staying the same and losing slowly, a protein figure, and a way to save your targets.",
  },
  {
    question: "Can you create a workout plan for me?",
    answer: "Here's a simple week to start with.",
    items: ["Monday: full body strength", "Wednesday: 30 minute run", "Friday: full body strength"],
    chip: "3 days a week, about 40 minutes",
    action: "Save workout plan",
    spoken:
      "You ask for a workout plan. It answers with three sessions across the week, how long they take, and a way to save the plan.",
  },
];

const EXAMPLE_MS = 5000;

function ExampleChat() {
  const c = useThemeColors();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Starts on its own only when the phone is not set to reduce motion.
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduce) => {
        if (live) setPlaying(!reduce);
      })
      .catch(() => {
        if (live) setPlaying(true);
      });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % EXAMPLES.length), EXAMPLE_MS);
    return () => clearInterval(id);
  }, [playing]);

  const example = EXAMPLES[index] ?? EXAMPLES[0]!;
  return (
    <View className="mx-margin mt-group gap-item">
      <View className="min-h-[44px] flex-row items-center">
        <Text
          className="flex-1 text-[13px] font-bold uppercase text-muted-foreground"
          style={{ letterSpacing: 1.4 }}
        >
          What it will do
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={playing ? "Pause examples" : "Play examples"}
          onPress={() => setPlaying((p) => !p)}
          className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
        >
          <Text className="text-[14px] font-bold text-primary">{playing ? "Pause" : "Play"}</Text>
        </Pressable>
      </View>
      <View
        className="gap-item"
        pointerEvents="none"
        accessible
        accessibilityLabel={`Example of what the assistant will do. ${example.spoken}`}
      >
        <View className="min-h-[68px] justify-end">
          <View className="ml-[32px] self-end rounded-[20px] bg-secondary px-[16px] py-[12px]">
            <Text
              className="text-[16px] font-semibold text-secondary-foreground"
              style={{ lineHeight: 22 }}
            >
              {example.question}
            </Text>
          </View>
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
            {example.answer}
          </Text>
          <View>
            {example.items.map((item, i) => (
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
            <Text className="text-[15px] font-bold text-secondary-foreground">{example.chip}</Text>
          </View>
          <View className="min-h-[44px] items-center justify-center rounded-full bg-primary px-[16px]">
            <Text className="text-[15px] font-bold text-primary-foreground">{example.action}</Text>
          </View>
        </View>
        <Text className="text-center text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
          These are examples. The products, scores and numbers are for show.
        </Text>
      </View>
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
