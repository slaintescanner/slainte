import { Stack } from "expo-router";
import { Linking, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MenuRow } from "@/components/MenuRow";
import { ScreenTitle } from "@/components/ScreenTitle";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { type AppLink, openLink } from "@/lib/links";
import { useThemeColors } from "@/lib/theme";

const INSTAGRAM = "https://www.instagram.com/slainte_scanner/";

// Help pages and Sláinte's Instagram, reached from the gear on Account.
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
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
