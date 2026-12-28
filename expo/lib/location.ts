import { requireOptionalNativeModule } from "expo";
import type * as KeepAwakeModule from "expo-keep-awake";
import type * as LocationModule from "expo-location";
import { Platform } from "react-native";

// Null on installs made before the walk map was added, so nothing crashes there.
export const Location: typeof LocationModule | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoLocation") ? require("expo-location") : null;

// Keeps the screen on while a walk is recorded, since recording stops when the phone locks.
export const KeepAwake: typeof KeepAwakeModule | null =
  Platform.OS !== "web" && requireOptionalNativeModule("ExpoKeepAwake") ? require("expo-keep-awake") : null;
