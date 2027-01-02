import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, Text, View } from "react-native";

import { MenuRow } from "@/components/MenuRow";
import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { clearDeviceData } from "@/lib/device-data";
import { flushScans } from "@/lib/my-scans";
import { PUBLIC_CORE_RELEASE } from "@/lib/release";
import { clearRecipeBook } from "@/lib/recipe-book";
import { forgetShoppingList } from "@/lib/shopping-list";
import { useWalkOpen } from "@/lib/walk-open";
import { ApiError, deleteMyAccount } from "@/lib/api.gen";
import { disconnectApple } from "@/lib/apple-disconnect";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";
import { clearWalkSession } from "@/lib/walk-session";
import { clearWalks } from "@/lib/walks";

// Signs out this phone only: the default would also end the person's session on the site and their other devices.
async function signOut(userId: string | null, send = true) {
  // Scans still waiting for signal get one last try, so signing out loses none of them.
  if (userId && send) await flushScans(userId).catch(() => {});
  await supabase.auth.signOut({ scope: "local" });
  // The next person on this phone must not see the last one's scans, details or walks.
  clearWalks();
  clearRecipeBook();
  forgetShoppingList();
  await clearWalkSession();
  await clearDeviceData();
}

// Opens the phone's own share sheet with the site's address. Nothing is sent until the person picks where.
function invite() {
  const url = "https://tryslainte.ie";
  void Share.share(Platform.OS === "ios" ? { url } : { message: url }).catch(() => {});
}

function SignedIn({ email }: { email: string | null }) {
  const toast = useToast();
  const c = useThemeColors();
  const { membership, membershipLoading, userId } = useAccount();
  const { open: walkOpen } = useWalkOpen();
  const walking = walkOpen && !PUBLIC_CORE_RELEASE;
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
      await signOut(userId, false);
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
      <View className="flex-row justify-end px-margin">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() => router.push("/settings")}
          className="h-[44px] w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary"
        >
          <SymbolView {...symbolProps("gearshape", { android: "settings" })} tintColor={c.primary} size={22} />
        </Pressable>
      </View>
      <ScreenTitle title="Account" lead={email ?? undefined} />
      <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        <MenuRow label="Dashboard" onPress={() => router.navigate("/")} />
        <MenuRow label="History" onPress={() => router.push("/history")} />
        <MenuRow
          label="Sláinte+"
          detail={membershipLoading ? undefined : membership?.isMember ? "Member" : "Not a member"}
          onPress={() => router.push("/plus")}
          last
        />
      </View>
      {/* The tools that come with Sláinte+. Each screen checks membership itself. */}
      <Text accessibilityRole="header" className="mx-margin mb-item px-inset text-[15px] font-semibold text-muted-foreground">
        Member tools
      </Text>
      <View className="mx-margin mb-group overflow-hidden rounded-card bg-card">
        <MenuRow label="Protein calculator" onPress={() => router.push("/plus/macros")} />
        <MenuRow label="Step counter" onPress={() => router.push("/plus/steps")} />
        {/* Open to the owner's account first; the server decides who sees it. */}
        {walking ? <MenuRow label="Walking" onPress={() => router.push("/walk")} /> : null}
        <MenuRow label="Training calendar" onPress={() => router.push("/plus/calendar")} />
        <MenuRow label="Shopping lists" onPress={() => router.push("/plus/lists")} />
        <MenuRow label={membership?.recipeLibrary ? "Recipes" : "Recipe book"} onPress={() => router.push("/plus/recipes")} last />
      </View>
      <View className="mx-margin mb-group gap-item rounded-card bg-card p-inset">
        <Text className="text-[17px] text-foreground">Know someone who’d give Sláinte a go?</Text>
        <Button variant="tinted" className="rounded-full" onPress={invite}>
          Invite a friend
        </Button>
      </View>
      <View className="mx-margin gap-item">
        <Button variant="tinted" className="min-h-[52px] rounded-full" onPress={() => void signOut(userId)}>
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

// The site's Account menu: dashboard, history, Sláinte+, inviting a friend and sign out; the gear opens Settings. Only signed-in people reach it.
export default function AccountScreen() {
  const pad = useTabInsets();
  const { loading, signedIn, email } = useAccount();

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingTop: pad.top + 8, paddingBottom: pad.bottom + 32 }}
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
