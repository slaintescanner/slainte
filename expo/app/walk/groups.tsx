import { ScrollView, Text, View } from "react-native";

import { CARD, cardEdge, HEADING, WalkTop } from "@/components/walk/parts";
import { useWalkBarClearance } from "@/components/walk/WalkTabBar";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

const COMING = ["Friends you walk with", "Walking clubs", "Weekly challenges", "A weekly leaderboard"];

// Walking with other people is not built yet, so this says so plainly and shows nobody and nothing made up.
export default function WalkGroups() {
  const c = useThemeColors();
  const clearance = useWalkBarClearance();
  return (
    <View className="flex-1 bg-background">
      <WalkTop title="Groups" />
      <ScrollView contentContainerStyle={{ ...readable, paddingHorizontal: 20, paddingTop: 8, paddingBottom: clearance }}>
        <View className={cn(CARD, "gap-item p-inset")} style={{ ...cardEdge, borderColor: c.border }}>
          <Text accessibilityRole="header" className={cn("text-[22px] font-extrabold", HEADING)}>
            Groups are not open yet
          </Text>
          <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
            For now every walk is yours alone and nobody else can see it. These will open here once walking with other people is ready.
          </Text>
          <View>
            {COMING.map((line, i) => (
              <View key={line} className="min-h-[44px] justify-center border-border" style={{ borderTopWidth: i ? 1 / 3 : 0 }}>
                <Text className="text-[17px] text-foreground">{line}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
