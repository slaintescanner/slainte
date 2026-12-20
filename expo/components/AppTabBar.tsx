import type { BottomTabBarProps } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { barShadow, centreQuiet, tabs } from "@/lib/tabs";
import { hairline, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { useToastClearance } from "@/lib/toast-clearance";

const BAR_HEIGHT = 62;
// Breathing room between the last line of a screen and the top of the bar.
const BAR_GAP = 12;
// Rounding of the bar's top corners; its bottom runs off the screen edge.
const BAR_RADIUS = 22;
const CENTRE = 72;
// How far the centre button stands above the bar.
const LIFT = 16;
// Clear space kept either side of the centre button, so Scan and Agent sit away from it.
const CENTRE_ROOM = 40;

/** Bottom space a tab screen's scroll content needs to clear the tab bar and its raised button. */
export function useTabBarClearance(): number {
  return BAR_HEIGHT + LIFT + BAR_GAP + useSafeAreaInsets().bottom;
}

/** The app's bottom bar on every platform: four tabs in a bar fixed to the bottom edge of the screen and a raised round button in the middle. */
export function AppTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const insets = useSafeAreaInsets();
  useToastClearance(BAR_HEIGHT + LIFT);

  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0, alignItems: "center" }}>
      {/* The bar's surface runs edge to edge and down through the home-indicator area, so nothing shows beneath it. */}
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: BAR_HEIGHT + insets.bottom,
          borderTopLeftRadius: BAR_RADIUS,
          borderTopRightRadius: BAR_RADIUS,
          backgroundColor: c.card,
          borderTopWidth: hairline,
          borderColor: c.border,
          boxShadow: barShadow[scheme],
        }}
      />
      {/* Tall enough to hold the raised button, so every part of it takes a tap. */}
      <View pointerEvents="box-none" style={{ width: "100%", maxWidth: 440, height: BAR_HEIGHT + LIFT, marginBottom: insets.bottom, paddingHorizontal: 16 }}>
        <View accessibilityRole="tablist" pointerEvents="box-none" style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 6 }}>
          {state.routes.map((route) => {
            const tab = tabs.find((t) => t.name === route.name);
            if (!tab) return null;
            const focused = state.routes[state.index]?.key === route.key;
            const label = descriptors[route.key]?.options.title ?? tab.title;
            const onPress = () => {
              const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            };
            const icon = (color: string, size: number) => (
              <SymbolView
                name={{ ios: focused ? tab.sf.selected : tab.sf.default, android: tab.md as never, web: tab.md as never }}
                tintColor={color}
                size={size}
              />
            );

            if (tab.centre) {
              const fill = focused ? c.primary : centreQuiet[scheme].fill;
              const ink = focused ? c.primaryForeground : centreQuiet[scheme].ink;
              return (
                <View key={route.key} pointerEvents="box-none" style={{ width: CENTRE + CENTRE_ROOM, alignItems: "center", height: BAR_HEIGHT + LIFT }}>
                  <Pressable
                    accessibilityRole="tab"
                    aria-selected={focused}
                    accessibilityLabel={label}
                    onPress={onPress}
                    className="active:opacity-80"
                    style={{
                      width: CENTRE,
                      height: CENTRE,
                      borderRadius: CENTRE / 2,
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 2,
                      backgroundColor: fill,
                      borderWidth: 3,
                      borderColor: c.card,
                      boxShadow: barShadow[scheme],
                    }}
                  >
                    {icon(ink, 22)}
                    <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: "700", color: ink }}>
                      {label}
                    </Text>
                  </Pressable>
                </View>
              );
            }

            const tint = focused ? c.primary : c.mutedForeground;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                aria-selected={focused}
                accessibilityLabel={label}
                onPress={onPress}
                className="active:opacity-60"
                style={{ flex: 1, height: BAR_HEIGHT, minWidth: 44, alignItems: "center", justifyContent: "center", gap: 3 }}
              >
                {icon(tint, 24)}
                <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: focused ? "700" : "600", color: tint }}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}
