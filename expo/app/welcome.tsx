import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";

// What a signed-out person opens on: sign in, or create an account.
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const enter = useEntrance("welcome");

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
          <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
            See what’s in the products you buy.
          </Text>
        </View>
      </Animated.View>
      <Animated.View entering={enter(1)}>
        <View className="gap-item px-margin">
          <Button
            className="min-h-[52px] rounded-full"
            onPress={() => router.push({ pathname: "/sign-in", params: { mode: "signin" } })}
          >
            Sign in
          </Button>
          <Button
            variant="tinted"
            className="min-h-[52px] rounded-full"
            onPress={() => router.push({ pathname: "/sign-in", params: { mode: "signup" } })}
          >
            Create an account
          </Button>
        </View>
      </Animated.View>
    </ScrollView>
  );
}
