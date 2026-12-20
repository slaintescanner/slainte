import { router } from "expo-router";
import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { markWelcomeSeen } from "@/lib/welcome";

// The first screen of a fresh install, shown once: create an account, sign in, or scan as a guest.
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const enter = useEntrance("welcome");

  useEffect(() => {
    markWelcomeSeen();
  }, []);

  return (
    <ScrollView
      className="bg-background"
      contentContainerStyle={{
        ...readable,
        flexGrow: 1,
        paddingTop: insets.top + 32,
        paddingBottom: insets.bottom + 20,
      }}
    >
      <Animated.View entering={enter(0)} style={{ flex: 1 }}>
        <View className="flex-1 items-center justify-center gap-item px-margin py-pause">
          <Text
            accessibilityRole="header"
            className="text-center text-[34px] font-extrabold text-foreground"
            style={{ lineHeight: 41, letterSpacing: -0.6 }}
          >
            Welcome to Sláinte
          </Text>
          <Text
            className="text-center text-[17px] text-muted-foreground"
            style={{ lineHeight: 23 }}
          >
            See what’s in the products you buy.
          </Text>
        </View>
      </Animated.View>
      <Animated.View entering={enter(1)}>
        <View className="gap-item px-margin">
          <Button
            className="min-h-[52px] rounded-full"
            onPress={() => router.replace({ pathname: "/account", params: { mode: "signup" } })}
          >
            Get started
          </Button>
          <Button
            variant="tinted"
            className="min-h-[52px] rounded-full"
            onPress={() => router.replace({ pathname: "/account", params: { mode: "signin" } })}
          >
            I already have an account
          </Button>
          <Button
            variant="ghost"
            className="min-h-[44px] rounded-full"
            onPress={() => router.replace("/scan")}
          >
            Try a scan first
          </Button>
        </View>
      </Animated.View>
    </ScrollView>
  );
}
