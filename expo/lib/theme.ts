import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fafcf8",
    foreground: "#172019",
    card: "#ffffff",
    cardForeground: "#172019",
    primary: "#164b36",
    primaryForeground: "#fafcf8",
    secondary: "#eef8e8",
    secondaryForeground: "#164b36",
    muted: "#eef8e8",
    mutedForeground: "#566a5e",
    destructive: "#d70015",
    destructiveForeground: "#ffffff",
    border: "#e1e9de",
    input: "#eef4e9",
  },
  dark: {
    background: "#111112",
    foreground: "#f5f6f4",
    card: "#1c1c1e",
    cardForeground: "#f5f6f4",
    primary: "#79d32f",
    primaryForeground: "#0f3527",
    secondary: "#2a2a2d",
    secondaryForeground: "#f5f6f4",
    muted: "#2a2a2d",
    mutedForeground: "#b8bcb8",
    destructive: "#ff6467",
    destructiveForeground: "#111112",
    border: "#323235",
    input: "#2a2a2d",
  },
} as const;

// The walking section's own colours. `accent` is the green of the welcome screen's Sign in button and
// carries every main action there, in light and dark, always with `accentInk` on it. `loop` is the
// deeper green a closed loop keeps on the map; `sea` is the map's water, behind the map while it loads.
export const walkColors = {
  accent: "#79d32f",
  accentInk: "#0f3527",
  forest: "#164b36",
  loop: "#1d6b2a",
  sea: { light: "#8ecdf0", dark: "#102b3b" },
  land: { light: "#e3efd3", dark: "#1b221c" },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

/** The deep green behind the opening Sláinte signature; the signature itself takes it on light screens. */
export const introGreen = "#101b16";
