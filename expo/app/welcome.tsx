import { Image } from "expo-image";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { useReduceMotion } from "@/lib/motion";
import { palette } from "@/lib/theme";

// The welcome is always the dark look of the handwriting film, whatever the phone's appearance is set to.
const c = palette.dark;
const FILM_BACKGROUND = "#131814";
// When the last letter of the signature lands, counted from the film starting.
const WRITTEN_MS = 2000;

// What a signed-out person opens on: the signature writes itself, then sign in or create an account.
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const [ready, setReady] = useState(reduce);
  const shown = useSharedValue(reduce ? 1 : 0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const buttons = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: (1 - shown.value) * 12 }],
  }));

  const revealAfter = (ms: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setReady(true);
      shown.value = withTiming(1, { duration: 450 });
    }, ms);
  };

  useEffect(() => {
    // If the film never loads, the buttons still arrive.
    if (!reduce) revealAfter(WRITTEN_MS + 1500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: FILM_BACKGROUND }}>
      <StatusBar style="light" />
      {reduce ? (
        <View style={StyleSheet.absoluteFill} className="items-center justify-center">
          <Text
            accessibilityRole="header"
            className="text-center font-black"
            style={{ color: c.foreground, fontSize: 60, lineHeight: 70, letterSpacing: -1.8 }}
          >
            Sláinte
          </Text>
        </View>
      ) : (
        <Image
          source={require("../assets/intro/slainte-intro.webp")}
          accessibilityRole="header"
          accessibilityLabel="Sláinte"
          contentFit="cover"
          autoplay
          onLoad={() => revealAfter(WRITTEN_MS)}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Animated.View
        pointerEvents={ready ? "auto" : "none"}
        style={[{ ...readable, marginTop: "auto", paddingBottom: insets.bottom + 20 }, buttons]}
      >
        <View className="gap-item px-margin">
          <Pressable
            accessibilityRole="button"
            className="min-h-[52px] items-center justify-center rounded-full px-4 active:opacity-80"
            style={{ backgroundColor: c.primary }}
            onPress={() => router.push({ pathname: "/sign-in", params: { mode: "signin" } })}
          >
            <Text className="text-[17px] font-semibold" style={{ color: FILM_BACKGROUND }}>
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
    </View>
  );
}
