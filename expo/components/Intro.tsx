import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { useReduceMotion } from "@/lib/motion";

const PLAYS_MS = 3000;
// Shown once each time the app is opened, never again when screens change.
let played = false;

/** The Sláinte signature writing itself out as the app opens, for someone signed in; the welcome plays it itself.
 * A tap skips it; Reduce Motion leaves it out. */
export function Intro({ enabled }: { enabled: boolean }) {
  const reduce = useReduceMotion();
  const [show, setShow] = useState(() => !played);
  const opacity = useSharedValue(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  const leave = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    opacity.value = withTiming(0, { duration: 320 }, (done) => {
      if (done) scheduleOnRN(setShow, false);
    });
  };
  const after = (ms: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(leave, ms);
  };

  useEffect(() => {
    if (!enabled || played) return;
    played = true;
    // Whatever the picture does, the app is never held longer than this.
    after(PLAYS_MS + 1500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  if (!enabled || !show || reduce) return null;
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, style]}
      className="bg-[#101b16] dark:bg-[#101b16]"
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sláinte. Skip intro"
        onPress={leave}
        style={{ flex: 1 }}
      >
        <Image
          source={require("../assets/intro/slainte-intro.webp")}
          contentFit="cover"
          autoplay
          onLoad={() => after(PLAYS_MS)}
          style={{ flex: 1 }}
        />
      </Pressable>
    </Animated.View>
  );
}
