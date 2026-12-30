import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppleButton } from "@/components/AppleButton";
import { GoogleButton } from "@/components/GoogleButton";
import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { lovable, NativeSignInError } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { readable } from "@/lib/layout";
import { openLink, appLinks } from "@/lib/links";
import { signIn, signUp } from "@/lib/supabase-auth";
import { useThemeColors } from "@/lib/theme";

type Mode = "signin" | "signup" | "forgot";

function SignInForm({ initial }: { initial: Mode }) {
  const [mode, setMode] = useState<Mode>(initial);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const address = email.trim();
  const ready = /^\S+@\S+\.\S+$/.test(address) && (mode === "forgot" || password.length >= 6);

  const submit = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setNote(null);
    try {
      if (mode === "forgot") {
        const { resetPassword } = await appLinks();
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: resetPassword });
        if (error) throw error;
        setNote({ text: "Check your email for a reset link.", bad: false });
        setMode("signin");
      } else if (mode === "signup") {
        await signUp(address, password);
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setNote({ text: "Check your email to confirm your account, then sign in here.", bad: false });
          setMode("signin");
        }
      } else {
        await signIn(address, password);
      }
    } catch {
      setNote({
        text:
          mode === "signin"
            ? "That email and password did not match. Check them and try again."
            : mode === "signup"
              ? "The account could not be created. You may already have one with this email."
              : "The reset email could not be sent. Check the address and try again.",
        bad: true,
      });
    } finally {
      setBusy(false);
    }
  };

  // The same Google and Apple sign-in as the site, so an existing account comes back with its scans and Sláinte+.
  const social = async (provider: "google" | "apple") => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    const result = await lovable.auth.signInWithOAuth(provider);
    setBusy(false);
    if (!result.error) return;
    // Closing the browser is a change of mind, not a failure.
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setNote({ text: `${provider === "apple" ? "Apple" : "Google"} sign-in did not complete. Please try again.`, bad: true });
  };

  const title = mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Welcome back";
  const lead =
    mode === "signup"
      ? "Keep your scans across your phone and the Sláinte site."
      : mode === "forgot"
        ? "We will email you a link to choose a new one."
        : "Sign in to see your scans and Sláinte+.";

  return (
    <View>
      <ScreenTitle title={title} lead={lead} />
      <View className="mx-margin gap-item rounded-[28px] bg-card p-margin">
        <Input
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          accessibilityLabel="Email"
          returnKeyType={mode === "forgot" ? "send" : "next"}
        />
        {mode === "forgot" ? null : (
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            secureTextEntry
            autoCapitalize="none"
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            textContentType={mode === "signup" ? "newPassword" : "password"}
            accessibilityLabel="Password"
            returnKeyType="go"
            onSubmitEditing={submit}
          />
        )}
        {note ? <Text className={note.bad ? "text-[15px] text-destructive" : "text-[15px] text-foreground"}>{note.text}</Text> : null}
        <Button disabled={!ready || busy} className={`min-h-[52px] rounded-full ${ready && !busy ? "" : "opacity-40"}`} onPress={submit}>
          {busy ? "One moment" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}
        </Button>
        {mode === "signin" ? (
          <Button variant="ghost" onPress={() => (setMode("forgot"), setNote(null))}>
            Forgot your password?
          </Button>
        ) : null}
        {mode === "forgot" ? null : (
          <>
            <View className="flex-row items-center gap-item py-stack">
              <View className="h-px flex-1 bg-border" />
              <Text className="text-[13px] text-muted-foreground">or</Text>
              <View className="h-px flex-1 bg-border" />
            </View>
            <GoogleButton disabled={busy} onPress={() => void social("google")} />
            <AppleButton disabled={busy} onPress={() => void social("apple")} />
          </>
        )}
        <Button variant="ghost" onPress={() => (setMode(mode === "signin" ? "signup" : "signin"), setNote(null))}>
          {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
        </Button>
      </View>
      <View className="mt-item flex-row items-center justify-center gap-inset">
        <Pressable accessibilityRole="link" onPress={() => void openLink("privacy")} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
          <Text className="text-[13px] text-muted-foreground">Privacy</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => void openLink("terms")} className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
          <Text className="text-[13px] text-muted-foreground">Terms</Text>
        </Pressable>
      </View>
    </View>
  );
}

// Sign in, create an account or reset a password. The welcome opens it on ?mode=signin or ?mode=signup;
// once a session exists the app swaps this screen for Home by itself.
export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const initial: Mode = mode === "signup" ? "signup" : "signin";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Back",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingTop: 24, paddingBottom: insets.bottom + 32 }}
      >
        <SignInForm key={initial} initial={initial} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
