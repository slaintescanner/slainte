import { Image } from "expo-image";
import { Pressable, Text } from "react-native";

import { useAppColorScheme } from "@/lib/theme";

// Apple's own logo files from Apple Design Resources; each carries its button color as its background.
// They must not be redrawn, recolored or cropped.
const whiteLogo = require("../assets/apple/siwa-logo-white.svg");
const blackLogo = require("../assets/apple/siwa-logo-black.svg");

// Apple's rules fix these colors: a black button on light screens, a white one on dark screens.
const onLight = { backgroundColor: "#000000", color: "#FFFFFF", logo: whiteLogo };
const onDark = { backgroundColor: "#FFFFFF", color: "#000000", logo: blackLogo };

const HEIGHT = 52;

/** "Continue with Apple", drawn to Apple's sign-in button rules in the app's pill shape. */
export function AppleButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const t = useAppColorScheme() === "dark" ? onDark : onLight;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Apple"
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center justify-center overflow-hidden rounded-full active:opacity-70 ${disabled ? "opacity-40" : ""}`}
      style={{ backgroundColor: t.backgroundColor, minHeight: HEIGHT, paddingHorizontal: 16 }}
    >
      {/* The logo file is 31 x 44 and fills the button's height, as Apple asks. */}
      <Image source={t.logo} accessible={false} contentFit="contain" style={{ width: (31 / 44) * HEIGHT, height: HEIGHT }} />
      {/* Apple sets the title at 43% of the button's height. */}
      <Text style={{ color: t.color, fontSize: Math.round(HEIGHT * 0.43), fontWeight: "500" }}>Continue with Apple</Text>
    </Pressable>
  );
}
