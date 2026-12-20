import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { palette } from "@/lib/theme";

// The welcome is always the dark green look, whatever the phone's appearance is set to.
const c = palette.dark;

// What a signed-out person opens on: sign in, or create an account.
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const enter = useEntrance("welcome");

  return (
    <ScrollView
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{
        ...readable,
        flexGrow: 1,
        paddingTop: insets.top + 32,
        paddingBottom: insets.bottom + 20,
      }}
    >
      <StatusBar style="light" />
      <Animated.View entering={enter(0)} style={{ flex: 1 }}>
        <View className="flex-1 items-center justify-center gap-inline px-margin py-pause">
          <Text
            accessibilityRole="header"
            className="text-center font-black"
            style={{ color: c.foreground, fontSize: 60, lineHeight: 70, letterSpacing: -1.8 }}
          >
            Sláinte
          </Text>
          <Text className="text-center text-[22px]" style={{ color: c.foreground, lineHeight: 28 }}>
            Conas atá tú?
          </Text>
        </View>
      </Animated.View>
      <Animated.View entering={enter(1)}>
        <View className="gap-item px-margin">
          <Pressable
            accessibilityRole="button"
            className="min-h-[52px] items-center justify-center rounded-full px-4 active:opacity-80"
            style={{ backgroundColor: c.primary }}
            onPress={() => router.push({ pathname: "/sign-in", params: { mode: "signin" } })}
          >
            <Text className="text-[17px] font-semibold" style={{ color: c.background }}>
              Sign in
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            className="min-h-[52px] items-center justify-center rounded-full px-4 active:opacity-80"
            style={{ backgroundColor: c.card }}
            onPress={() => router.push({ pathname: "/sign-in", params: { mode: "signup" } })}
          >
            <Text className="text-[17px] font-semibold" style={{ color: c.primary }}>
              Create an account
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </ScrollView>
  );
}
