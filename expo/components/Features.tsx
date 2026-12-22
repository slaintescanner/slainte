import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

// The site's Sláinte+ features, with the same names, lines and artwork.
export const FEATURES = [
  {
    title: "Deeper Insights",
    body: "Be productive with the data from the food or products you consume.",
    image: require("../assets/premium/insights-carrot.webp"),
    to: "/plus/insights" as const,
  },
  {
    title: "Better Swaps",
    body: "Every better-scoring alternative on every product, with the reasons, plus swaps for your own lowest scorers.",
    image: require("../assets/premium/swaps-apple.webp"),
    to: "/plus/swaps" as const,
  },
  {
    title: "Offline Scanning",
    body: "Scan when you are not connected to the internet.",
    image: require("../assets/premium/offline-apple.webp"),
    to: null,
  },
  {
    title: "AI Shopping Assistance",
    body: "Set up meal plans, workout plans and become your personal assistant.",
    image: require("../assets/premium/ai-broccoli.webp"),
    to: "/agent" as const,
  },
];

/** One feature card. Members open the ready ones; everyone else just reads them. */
export function FeatureCard({ feature, open }: { feature: (typeof FEATURES)[number]; open: boolean }) {
  const body = (
    <>
      <Image source={feature.image} style={{ width: 80, height: 80 }} contentFit="contain" />
      <Text className="text-center text-[17px] font-extrabold text-primary">{feature.title}</Text>
      <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
        {feature.body}
      </Text>
      {feature.to === null ? (
        <View className="rounded-full bg-[#fa8615]/15 px-[12px] py-[5px]">
          <Text className="text-[13px] font-extrabold uppercase text-[#a85300] dark:text-[#ffb46b]" style={{ letterSpacing: 1.6 }}>
            Coming soon
          </Text>
        </View>
      ) : open ? (
        <Text className="text-[15px] font-bold text-primary">Open</Text>
      ) : null}
    </>
  );
  const frame = "mx-margin mb-item items-center gap-stack rounded-[28px] bg-card p-margin";
  if (open && feature.to) {
    const to = feature.to;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${feature.title}`} onPress={() => router.push(to)} className={`${frame} active:bg-secondary`}>
        {body}
      </Pressable>
    );
  }
  return <View className={frame}>{body}</View>;
}
