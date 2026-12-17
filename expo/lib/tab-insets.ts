import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

/** Padding a tab screen's scroll content needs: the native iOS tab bar insets content itself. */
export function useTabInsets(): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { top: 0, bottom: 0 };
  return { top: insets.top, bottom: Platform.OS === "web" ? clearance : 0 };
}
