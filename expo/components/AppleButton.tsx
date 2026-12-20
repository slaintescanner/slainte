import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import { SOCIAL_ROW_WIDTH } from "@/components/GoogleButton";

import { useAppColorScheme } from "@/lib/theme";

// Apple's own logo files from Apple Design Resources; each carries its button color as its background.
// They must not be redrawn, recolored or cropped.
const whiteLogo = require("../assets/apple/siwa-logo-white.svg");
const blackLogo = require("../assets/apple/siwa-logo-black.svg");

// Apple's rules fix these colors: a black button on light screens, a white one on dark screens.
const onLight = { backgroundColor: "#000000", color: "#FFFFFF", logo: whiteLogo };
const onDark = { backgroundColor: "#FFFFFF", color: "#000000", logo: blackLogo };

/** "Continue with Apple" in the app's pill shape, with its logo and title lined up under the Google button's. */
export function AppleButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const t = useAppColorScheme() === "dark" ? onDark : onLight;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Apple"
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[52px] items-center justify-center overflow-hidden rounded-full active:opacity-70 ${disabled ? "opacity-40" : ""}`}
      style={{ backgroundColor: t.backgroundColor, paddingHorizontal: 12 }}
    >
      <View className="flex-row items-center" style={{ width: SOCIAL_ROW_WIDTH }}>
        {/* The logo file is 31 x 44 with its own margin; at this size the apple is as tall as Google's G and centered under it. */}
        <Image source={t.logo} accessible={false} contentFit="contain" style={{ width: 30, height: 42 }} />
        <Text style={{ color: t.color, fontSize: 14, lineHeight: 20, fontWeight: "500", marginLeft: 4 }}>Continue with Apple</Text>
      </View>
    </Pressable>
  );
}
