import { Stack, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MenuRow } from "@/components/MenuRow";
import { ScreenTitle } from "@/components/ScreenTitle";
import { useToast } from "@/components/ui/Toast";
import { allowConsent, useConsentState, withdrawConsent } from "@/lib/ai-consent";
import { allowed, CONSENT_COPY, CONSENT_NOTE, type Purpose, PURPOSES } from "@/lib/ai-consent-rule";
import { appearances, setAppearance, useAppearance } from "@/lib/appearance";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { type AppLink, openLink } from "@/lib/links";
import { hairline, useThemeColors } from "@/lib/theme";

const INSTAGRAM = "https://www.instagram.com/slainte_scanner/";

// Light or dark, help pages and Sláinte's Instagram, reached from the gear on Account.
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const { appearance } = useAppearance();
  const failed = () => toast.show({ message: "That page could not be opened" });

  const consent = useConsentState();
  const [consentFailed, setConsentFailed] = useState(false);
  const [changing, setChanging] = useState<Purpose | null>(null);
  const { reload } = consent;
  const loadConsent = useCallback(() => {
    setConsentFailed(false);
    reload().catch(() => setConsentFailed(true));
    // Asked again whenever Settings opens, so it shows what the account holds now.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consent.userId]);
  useFocusEffect(loadConsent);

  // Takes effect at once: the server sends nothing for a use unless its switch is on.
  const change = (purpose: Purpose, on: boolean) => {
    if (!consent.userId || changing) return;
    tick();
    setChanging(purpose);
    (on ? allowConsent : withdrawConsent)(consent.userId, purpose)
      .catch(() => toast.show({ message: "That could not be changed. Try again." }))
      .finally(() => setChanging(null));
  };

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
        <Text
          accessibilityRole="header"
          className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground"
        >
          Appearance
        </Text>
        <View
          accessibilityRole="radiogroup"
          className="mx-margin mb-group flex-row gap-inline rounded-card bg-card p-inline"
        >
          {appearances.map((a) => {
            const on = a.value === appearance;
            return (
              <Pressable
                key={a.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={
                  a.value === "system" ? "Match the phone" : `${a.label} appearance`
                }
                onPress={() => {
                  if (on) return;
                  tick();
                  setAppearance(a.value);
                }}
                className={
                  on
                    ? "min-h-[44px] flex-1 items-center justify-center rounded-control bg-primary"
                    : "min-h-[44px] flex-1 items-center justify-center rounded-control active:bg-secondary"
                }
              >
                <Text
                  className={
                    on
                      ? "text-[15px] font-bold text-primary-foreground"
                      : "text-[15px] font-semibold text-foreground"
                  }
                >
                  {a.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text
          accessibilityRole="header"
          className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground"
        >
          AI processing
        </Text>
        <View className="mx-margin overflow-hidden rounded-card bg-card">
          {consent.state ? (
            PURPOSES.map((p, i) => {
              const on = allowed(consent.state, p);
              return (
                // The whole row is the switch, so it is easy to hit; the small control is only the picture of it.
                <Pressable
                  key={p}
                  testID={`ai-switch-${p}`}
                  accessibilityRole="switch"
                  accessibilityLabel={`AI processing for ${CONSENT_COPY[p].setting}`}
                  accessibilityState={{ checked: on, disabled: changing !== null }}
                  aria-checked={on}
                  disabled={changing !== null}
                  onPress={() => change(p, !on)}
                  className="min-h-[52px] flex-row items-center gap-item border-border px-inset py-item active:bg-secondary"
                  style={{ borderBottomWidth: i === PURPOSES.length - 1 ? 0 : hairline }}
                >
                  <View className="flex-1 gap-[2px]">
                    <Text className="text-[17px] text-foreground">{CONSENT_COPY[p].setting}</Text>
                    <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                      {CONSENT_COPY[p].detail}
                    </Text>
                  </View>
                  <View pointerEvents="none" aria-hidden accessible={false} importantForAccessibility="no-hide-descendants">
                    <Switch value={on} disabled={changing !== null} trackColor={{ true: c.primary }} />
                  </View>
                </Pressable>
              );
            })
          ) : consentFailed ? (
            <View className="min-h-[52px] flex-row items-center gap-item px-inset">
              <Text className="flex-1 text-[15px] text-foreground">
                Your AI settings could not be loaded.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={loadConsent}
                className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
              >
                <Text className="text-[15px] font-bold text-primary">Try again</Text>
              </Pressable>
            </View>
          ) : (
            <View className="gap-item p-inset">
              <View className="h-[16px] w-1/2 rounded-full bg-muted" />
              <View className="h-[16px] w-2/3 rounded-full bg-muted" />
              <View className="h-[16px] w-1/3 rounded-full bg-muted" />
            </View>
          )}
        </View>
        <Text
          className="mx-margin mb-group mt-stack px-inset text-[13px] text-muted-foreground"
          style={{ lineHeight: 18 }}
        >
          {CONSENT_NOTE}
        </Text>
        <Text
          accessibilityRole="header"
          className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground"
        >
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
          <MenuRow
            label="Follow Sláinte on Instagram"
            onPress={() => void Linking.openURL(INSTAGRAM).catch(failed)}
            last
          />
        </View>
      </ScrollView>
    </>
  );
}
