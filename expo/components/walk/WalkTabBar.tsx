import type { BottomTabBarProps } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { barShadow } from "@/lib/tabs";
import { hairline, useAppColorScheme, useThemeColors, walkColors } from "@/lib/theme";
import { useToastClearance } from "@/lib/toast-clearance";
import { walkTabOf, walkTabs } from "@/lib/walk-tabs";

const BAR_HEIGHT = 58;
const CENTRE = 60;
// How far the Record button stands above the bar.
const LIFT = 20;

/** Bottom space a walking screen's content needs to clear the bar and its raised button. */
export function useWalkBarClearance(): number {
  return BAR_HEIGHT + LIFT + 12 + useSafeAreaInsets().bottom;
}

/** The walking section's own bottom bar: Home, Maps, the raised Record button, Groups and You. */
export function WalkTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const insets = useSafeAreaInsets();
  useToastClearance(BAR_HEIGHT + LIFT);
  const open = state.routes[state.index]?.name ?? "index";
  const lit = walkTabOf[open] ?? open;
  // In the dark the bright green reads as the selected tab; in the light the forest green does.
  const selected = scheme === "dark" ? walkColors.accent : walkColors.forest;

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" }}>
      <View
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR_HEIGHT + insets.bottom, backgroundColor: c.card, borderTopWidth: hairline, borderColor: c.border }}
      />
      <View pointerEvents="box-none" style={{ width: "100%", maxWidth: 480, height: BAR_HEIGHT + LIFT, marginBottom: insets.bottom }}>
        <View accessibilityRole="tablist" pointerEvents="box-none" style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 8 }}>
          {walkTabs.map((tab) => {
            const route = state.routes.find((r) => r.name === tab.name);
            if (!route) return null;
            const focused = lit === tab.name;
            const onPress = () => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (open !== tab.name && !event.defaultPrevented) navigateToTab(route.key);
            };
            const icon = (color: string, size: number) => (
              <SymbolView name={{ ios: focused ? tab.sf.selected : tab.sf.default, android: tab.md as never, web: tab.md as never }} tintColor={color} size={size} />
            );
            if (tab.centre) {
              return (
                <Pressable
                  key={tab.name}
                  accessibilityRole="tab"
                  aria-selected={focused}
                  accessibilityLabel={tab.title}
                  onPress={onPress}
                  className="active:opacity-80"
                  style={{ flex: 1, height: BAR_HEIGHT + LIFT, alignItems: "center", justifyContent: "flex-end", paddingBottom: 5, gap: 2 }}
                >
                  <View
                    style={{
                      width: CENTRE,
                      height: CENTRE,
                      borderRadius: CENTRE / 2,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: walkColors.accent,
                      borderWidth: 3,
                      borderColor: c.card,
                      boxShadow: barShadow[scheme],
                      position: "absolute",
                      top: 0,
                    }}
                  >
                    {icon(walkColors.accentInk, 26)}
                  </View>
                  <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: "700", color: focused ? selected : c.mutedForeground }}>
                    {tab.title}
                  </Text>
                </Pressable>
              );
            }
            const tint = focused ? selected : c.mutedForeground;
            return (
              <Pressable
                key={tab.name}
                accessibilityRole="tab"
                aria-selected={focused}
                accessibilityLabel={tab.title}
                onPress={onPress}
                className="active:opacity-60"
                style={{ flex: 1, height: BAR_HEIGHT, minWidth: 44, alignItems: "center", justifyContent: "center", gap: 3 }}
              >
                {icon(tint, 24)}
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: focused ? "700" : "600", color: tint }}>
                  {tab.title}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
