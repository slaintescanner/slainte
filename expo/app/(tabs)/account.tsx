import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { ApiError, deleteMyAccount } from "@/lib/api.gen";
import { disconnectApple } from "@/lib/apple-disconnect";
import { readable } from "@/lib/layout";
import { type AppLink, openLink } from "@/lib/links";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { hairline, useThemeColors } from "@/lib/theme";

// Signs out this phone only: the default would also end the person's session on the site and their other devices.
async function signOut() {
  await supabase.auth.signOut({ scope: "local" });
}

function Row({ label, detail, onPress, last }: { label: string; detail?: string | undefined; onPress: () => void; last?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-item border-border px-inset active:bg-secondary"
      style={{ borderBottomWidth: last ? 0 : hairline }}
    >
      <Text className="flex-1 text-[17px] text-foreground">{label}</Text>
      {detail ? <Text className="text-[15px] text-muted-foreground">{detail}</Text> : null}
      <SymbolView {...symbolProps("chevron.right", { android: "chevron_right" })} tintColor={c.mutedForeground} size={16} />
    </Pressable>
  );
}

function AccountLinks() {
  const toast = useToast();
  const open = (link: AppLink) => {
    void openLink(link).then((ok) => {
      if (!ok) toast.show({ message: "That page could not be opened" });
    });
  };
  return (
    <View className="mx-margin overflow-hidden rounded-card bg-card">
      <Row label="How scores work" onPress={() => open("methodology")} />
      <Row label="Privacy" onPress={() => open("privacy")} />
      <Row label="Terms" onPress={() => open("terms")} />
      <Row label="Contact us" onPress={() => open("contact")} last />
    </View>
  );
}

function SignedIn({ email }: { email: string | null }) {
  const toast = useToast();
  const { membership, membershipLoading } = useAccount();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const remove = async () => {
    setDeleting(true);
    setProblem(null);
    try {
      const { data } = await supabase.auth.getSession();
      const providers: unknown = data.session?.user.app_metadata["providers"];
      const usedApple = Array.isArray(providers) && providers.includes("apple");
      await deleteMyAccount();
      // Apple accounts also get the page that disconnects Sláinte from their Apple account.
      if (usedApple) await disconnectApple();
      await signOut();
      toast.show({
        message: usedApple
          ? "Your account was deleted. You can also remove Sláinte under Sign in with Apple in your Apple Account settings."
          : "Your account was deleted",
      });
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 409
          ? "Your yearly membership is still set to renew. Cancel it with the link in your payment receipt email, then delete your account here."
          : "Your account could not be deleted. Check your connection and try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View>
      <ScreenTitle title="Account" lead={email ?? undefined} />
      <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        <Row label="Dashboard" onPress={() => router.navigate("/")} />
        <Row label="History" onPress={() => router.push("/history")} />
        <Row
          label="Sláinte+"
          detail={membershipLoading ? undefined : membership?.isMember ? "Member" : "Not a member"}
          onPress={() => router.navigate("/plus")}
          last
        />
      </View>
      <View className="mb-group">
        <AccountLinks />
      </View>
      <View className="mx-margin gap-item">
        <Button variant="tinted" className="min-h-[52px] rounded-full" onPress={() => void signOut()}>
          Sign out
        </Button>
        {confirming ? (
          <View className="gap-item rounded-card bg-card p-inset">
            <Text className="text-[17px] font-bold text-foreground">Delete your account?</Text>
            <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
              This removes your account, your scans and any Sláinte+ access for good. It cannot be undone.
            </Text>
            {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
            <Pressable
              accessibilityRole="button"
              disabled={deleting}
              onPress={remove}
              className={`min-h-[44px] items-center justify-center rounded-full bg-destructive px-inset active:opacity-80 ${deleting ? "opacity-40" : ""}`}
            >
              <Text className="text-[17px] font-semibold text-destructive-foreground">{deleting ? "Deleting" : "Delete my account"}</Text>
            </Pressable>
            <Button variant="ghost" onPress={() => (setConfirming(false), setProblem(null))}>
              Keep my account
            </Button>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => setConfirming(true)}
            className="min-h-[44px] items-center justify-center rounded-full active:bg-secondary"
          >
            <Text className="text-[15px] text-destructive">Delete account</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// The site's Account menu: dashboard, history, Sláinte+ and sign out. Only signed-in people reach it.
export default function AccountScreen() {
  const pad = useTabInsets();
  const { loading, signedIn, email } = useAccount();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingTop: pad.top + 32, paddingBottom: pad.bottom + 32 }}
      >
        {loading || !signedIn ? (
          <View className="mx-margin gap-item rounded-[28px] bg-card p-margin">
            <View className="h-[44px] rounded-control bg-muted" />
            <View className="h-[44px] rounded-control bg-muted" />
            <View className="h-[52px] rounded-full bg-muted" />
          </View>
        ) : (
          <SignedIn email={email} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
