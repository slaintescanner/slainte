import { Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FEATURES, FeatureCard } from "@/components/Features";
import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-h-[44px] flex-row items-center justify-between gap-inset">
      <Text className="text-[17px] text-muted-foreground">{label}</Text>
      <Text className="flex-1 text-right text-[17px] font-bold text-primary">{value}</Text>
    </View>
  );
}

// The site's Sláinte+ members area: the features, then "Your membership". Reached from Me.
export default function PlusScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { loading, membership, membershipLoading, membershipFailed, refresh } = useAccount();
  const member = membership?.isMember === true;

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const waiting = loading || membershipLoading;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Me",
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
        <ScreenTitle
          title="Sláinte+"
          lead={
            member
              ? "Everything that comes with your membership."
              : "Membership adds deeper insights and every better swap."
          }
        />

        {waiting ? (
          <View>
            {[0, 1].map((i) => (
              <View
                key={i}
                className="mx-margin mb-item items-center gap-item rounded-[28px] bg-card p-margin"
              >
                <View className="h-[80px] w-[80px] rounded-full bg-muted" />
                <View className="h-[16px] w-1/2 rounded-full bg-muted" />
                <View className="h-[12px] w-3/4 rounded-full bg-muted" />
              </View>
            ))}
          </View>
        ) : (
          <>
            {member ? null : (
              <View className="mx-margin mb-group items-center gap-item">
                {membershipFailed ? (
                  <>
                    <Text className="text-center text-[15px] text-foreground">
                      Your membership could not be checked.
                    </Text>
                    <Button variant="tinted" onPress={refresh}>
                      Try again
                    </Button>
                  </>
                ) : (
                  <Text
                    className="text-center text-[15px] text-muted-foreground"
                    style={{ lineHeight: 21 }}
                  >
                    This account does not have Sláinte+. If you are a member, sign in with the
                    account you joined with and it carries over.
                  </Text>
                )}
              </View>
            )}

            {FEATURES.map((f) => (
              <FeatureCard key={f.title} feature={f} open={member} />
            ))}

            {member && membership ? (
              <View className="mx-margin mt-group rounded-[28px] bg-card p-margin">
                <Text
                  accessibilityRole="header"
                  className="mb-stack text-[22px] font-extrabold text-primary"
                >
                  Your membership
                </Text>
                <Line
                  label="Plan"
                  value={
                    membership.isAdmin
                      ? "Admin (full access)"
                      : membership.plan === "lifetime"
                        ? "Lifetime launch membership"
                        : "Yearly membership"
                  }
                />
                <Line
                  label={
                    membership.plan === "lifetime"
                      ? "Access"
                      : membership.cancelAtPeriodEnd
                        ? "Ends on"
                        : "Renews on"
                  }
                  value={
                    membership.plan === "lifetime" || !membership.periodEnd
                      ? "For life"
                      : new Date(membership.periodEnd).toLocaleDateString("en-IE", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })
                  }
                />
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </>
  );
}
