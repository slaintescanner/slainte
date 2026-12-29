import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { dayText, kmText, minutesText, walkTitle } from "@/lib/walk-format";
import type { Walk } from "@/lib/walks";

import { RouteThumb } from "./drawings";
import { CARD, cardEdge, HEADING } from "./parts";

/** One saved walk as a row: its shape, its name, and when, how far and how long. */
export function WalkRow({ walk, onPress }: { walk: Walk; onPress?: () => void }) {
  const c = useThemeColors();
  const facts = `${dayText(walk.startedAt)}, ${kmText(walk.distanceM)}, ${minutesText(walk.movingS)}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${walkTitle(walk)}. ${facts}.`}
      onPress={onPress ?? (() => router.push({ pathname: "/walk/detail/[id]", params: { id: walk.id } }))}
      className={cn(CARD, "min-h-[84px] flex-row items-center gap-item p-stack active:bg-secondary")}
      style={{ ...cardEdge, borderColor: c.border }}
    >
      <RouteThumb path={walk.path} loop={walk.isLoop} width={96} height={68} />
      <View className="flex-1 gap-inline">
        <Text numberOfLines={1} className={cn("text-[17px] font-bold", HEADING)}>
          {walkTitle(walk)}
        </Text>
        <Text numberOfLines={1} className="text-[14px] text-muted-foreground">
          {facts}
        </Text>
      </View>
      <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={14} />
    </Pressable>
  );
}
