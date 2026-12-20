import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/AppTabBar";

/** Padding a tab screen's scroll content needs to clear the status bar and the floating tab bar. */
export function useTabInsets(): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  // iOS scroll views already inset their content for the safe areas.
  if (Platform.OS === "ios") return { top: 0, bottom: clearance - insets.bottom };
  return { top: insets.top, bottom: clearance };
}
