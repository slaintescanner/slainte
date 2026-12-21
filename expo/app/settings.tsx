import { Stack } from "expo-router";
import { Linking, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MenuRow } from "@/components/MenuRow";
import { ScreenTitle } from "@/components/ScreenTitle";
import { useToast } from "@/components/ui/Toast";
import { appearances, setAppearance, useAppearance } from "@/lib/appearance";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { type AppLink, openLink } from "@/lib/links";
import { useThemeColors } from "@/lib/theme";

const INSTAGRAM = "https://www.instagram.com/slainte_scanner/";

// Light or dark, help pages and Sláinte's Instagram, reached from the gear on Account.
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const { appearance } = useAppearance();
  const failed = () => toast.show({ message: "That page could not be opened" });

  // The site's pages open over the app, with Done leading back here.
  const open = (link: AppLink) => {
    void openLink(link).then((ok) => {
      if (!ok) failed();
    });
  };

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Account",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
      >
        <ScreenTitle title="Settings" />
        <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
          Appearance
        </Text>
        <View accessibilityRole="radiogroup" className="mx-margin mb-group flex-row gap-inline rounded-card bg-card p-inline">
          {appearances.map((a) => {
            const on = a.value === appearance;
            return (
              <Pressable
                key={a.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={a.value === "system" ? "Match the phone" : `${a.label} appearance`}
                onPress={() => {
                  if (on) return;
                  tick();
                  setAppearance(a.value);
                }}
                className={on ? "min-h-[44px] flex-1 items-center justify-center rounded-control bg-primary" : "min-h-[44px] flex-1 items-center justify-center rounded-control active:bg-secondary"}
              >
                <Text className={on ? "text-[15px] font-bold text-primary-foreground" : "text-[15px] font-semibold text-foreground"}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
          Help & information
        </Text>
        <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
          <MenuRow label="How scores work" onPress={() => open("methodology")} />
          <MenuRow label="Privacy" onPress={() => open("privacy")} />
          <MenuRow label="Terms" onPress={() => open("terms")} />
          <MenuRow label="Contact us" onPress={() => open("contact")} last />
        </View>
        <View className="mx-margin overflow-hidden rounded-card bg-card">
          {/* Leaves the app for Instagram, and only on a tap. */}
          <MenuRow label="Follow Sláinte on Instagram" onPress={() => void Linking.openURL(INSTAGRAM).catch(failed)} last />
        </View>
      </ScrollView>
    </>
  );
}
