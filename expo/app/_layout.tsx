// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useLayoutEffect } from "react";
import { Platform, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { Intro } from "../components/Intro";
import { LovableApiGate } from "../components/lovable-api-gate";
import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { ExpandHost } from "../components/ui/ExpandCard";
import { useAppearance } from "../lib/appearance";
import { launchScreen } from "../lib/launch";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { PUBLIC_CORE_RELEASE } from "../lib/release";
import { useWho } from "../lib/who";
import { navigationThemes, useAppColorScheme } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";
// Defines the walk recorder's background task as the app loads, so readings reach it after the phone closed Sláinte.


// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`))
    ? group
    : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  // The saved session decides what opens, so no screen is offered until it has been read.
  const { userId, loading } = useWho();
  const launch = launchScreen({ checking: loading, signedIn: !!userId });
  const signedIn = launch === "home";

  const { appearance, loaded: appearanceRead } = useAppearance();

  useLayoutEffect(() => {
    // On web nothing else seeds NativeWind's store, so the saved choice from Settings is set here.
    if (Platform.OS !== "web") return;
    colorScheme.set(appearance);
  }, [appearance]);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady || !appearanceRead) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <ExpandHost>
                  <LovableApiGate>
                    {launch === "checking" ? (
                      <View className="flex-1 bg-background" />
                    ) : (
                      <Stack screenOptions={{ headerShown: false, ...platformStackOptions }}>
                        {/* The app itself: only with a session. Signing out lands on the welcome. */}
                        <Stack.Protected guard={signedIn} redirectTo="welcome">
                          <Stack.Screen name="(tabs)" />
                          <Stack.Screen name="history" />
                          <Stack.Screen name="search" />
                          <Stack.Screen name="settings" />
                          <Stack.Screen name="product/[barcode]" />
                          <Stack.Screen name="alternatives/[barcode]" />
                          <Stack.Screen name="plus/index" />
                          <Stack.Screen name="plus/insights" />
                          <Stack.Screen name="plus/swaps" />
                          <Stack.Screen name="plus/macros" />
                          <Stack.Screen name="plus/steps" />
                          <Stack.Screen name="plus/offline" />
                          <Stack.Screen name="plus/calendar" />
                          <Stack.Screen name="plus/lists" />
                          <Stack.Screen name="plus/recipes" />
                          <Stack.Screen name="plus/recipe-search" />
                          <Stack.Screen name="plus/recipe-links" />
                          <Stack.Screen name="plus/recipe/[id]" />
                         <Stack.Screen name="plus/list/[shop]" />
                          {/* Walking is in the build; the flag hides it again if it ever has to come out. */}
                          <Stack.Protected guard={!PUBLIC_CORE_RELEASE}>
                            <Stack.Screen name="walk" />
                          </Stack.Protected>
                          <Stack.Screen name="shop/[id]" />
                          <Stack.Screen name="browse" />
                          <Stack.Screen
                            name="shop-check"
                            options={{
                              presentation: "formSheet",
                              // Fixed heights: sizing the sheet to its contents closed the app on
                              // iPhone when it opened on a scored product with an alternative, which
                              // is taller than the screen and changes height as its picture loads.
                              sheetAllowedDetents: [0.7, 1],
                              sheetGrabberVisible: true,
                              // No bar: it sat over the product's name. The grabber closes the sheet.
                              headerShown: false,
                              title: "Check product",
                            }}
                          />
                        </Stack.Protected>
                        {/* The way in: only without a session. Signing in lands on Home. */}
                        <Stack.Protected guard={!signedIn} redirectTo="(tabs)">
                          <Stack.Screen name="welcome" />
                          <Stack.Screen name="sign-in" />
                        </Stack.Protected>
                      </Stack>
                    )}
                  </LovableApiGate>
                </ExpandHost>
                <ToastHost />
                <Intro enabled={signedIn} />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
