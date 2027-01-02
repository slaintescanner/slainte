import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { ACTIVITIES, type Activity, ON_ACTIVITY } from "@/lib/activity";
import { symbolProps } from "@/lib/symbols";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

/** The round coloured icon for a kind of training. Solid by default; `planned` is an outline, `skipped` greyed. */
export function ActivityDisc({ activity, size = 36, state = "solid" }: { activity: Activity; size?: number; state?: "solid" | "planned" | "skipped" }) {
  const c = useThemeColors();
  const dark = useAppColorScheme() === "dark";
  const look = ACTIVITIES[activity];
  const box =
    state === "solid"
      ? { backgroundColor: look.color }
      : state === "planned"
        ? { backgroundColor: c.card, borderWidth: 1.5, borderColor: look.color }
        : { backgroundColor: c.muted, opacity: 0.7 };
  const tint = state === "solid" ? ON_ACTIVITY : state === "planned" ? (dark ? look.inkDark : look.ink) : c.mutedForeground;
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, alignItems: "center", justifyContent: "center" }, box]}>
      <SymbolView {...symbolProps(look.symbol, { android: look.android })} tintColor={tint} size={Math.round(size * 0.56)} />
    </View>
  );
}
