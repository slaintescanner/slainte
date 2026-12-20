import { Platform, Pressable, Text } from "react-native";
import { SvgXml } from "react-native-svg";

import { useAppColorScheme } from "@/lib/theme";

// Google's own multicolor "G"; its colors and shape must stay as they are.
const G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

// Google's brand rules fix these colors; they are not the app's theme.
const light = { backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" };
const dark = { backgroundColor: "#131314", borderColor: "#8E918F", color: "#E3E3E3" };

// The logo and title are sized to match the Apple button beneath it, whose sizes Apple fixes.
/** "Continue with Google", drawn to Google's branding rules in the app's pill shape. */
export function GoogleButton({ onPress, disabled }: { onPress: () => void; disabled?: boolean }) {
  const t = useAppColorScheme() === "dark" ? dark : light;
  const ios = Platform.OS === "ios";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[52px] flex-row items-center justify-center rounded-full active:opacity-70 ${disabled ? "opacity-40" : ""}`}
      style={{
        backgroundColor: t.backgroundColor,
        borderColor: t.borderColor,
        borderWidth: 1,
        paddingHorizontal: ios ? 16 : 12,
        gap: ios ? 12 : 10,
      }}
    >
      <SvgXml xml={G} width={22} height={22} accessible={false} />
      <Text style={{ color: t.color, fontSize: 22, fontWeight: "500" }}>Continue with Google</Text>
    </Pressable>
  );
}
