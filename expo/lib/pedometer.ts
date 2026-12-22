import { requireOptionalNativeModule } from "expo";
import type * as PedometerModule from "expo-sensors/build/Pedometer";
import { Platform } from "react-native";

// Null in Quick view and on installs made before the step sensor was added, so nothing crashes there.
export const Pedometer: typeof PedometerModule | null =
  Platform.OS !== "web" && requireOptionalNativeModule("ExponentPedometer") ? require("expo-sensors/build/Pedometer") : null;
