import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";

import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "@/lib/account";
import { ApiError, deleteMyAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { type AppLink, appLinks, openLink } from "@/lib/links";
import { signIn, signOut, signUp } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { hairline, useThemeColors } from "@/lib/theme";

type Mode = "signin" | "signup" | "forgot";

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

function Links() {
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
        <Button variant="ghost" onPress={() => (setMode(mode === "signin" ? "signup" : "signin"), setNote(null))}>
          {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
        </Button>
      </View>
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
      await deleteMyAccount();
      await signOut();
      toast.show({ message: "Your account was deleted" });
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
        <Links />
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

// The site's Account menu: dashboard, history, Sláinte+ and sign out, with sign-in when nobody is signed in.
export default function AccountScreen() {
  const pad = useTabInsets();
  const { loading, signedIn, email } = useAccount();
  // The welcome screen opens this tab on a chosen form: ?mode=signup or ?mode=signin.
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const initial: Mode = mode === "signup" ? "signup" : "signin";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, paddingTop: pad.top + 32, paddingBottom: pad.bottom + 32 }}
      >
        {loading ? (
          <View className="mx-margin gap-item rounded-[28px] bg-card p-margin">
            <View className="h-[44px] rounded-control bg-muted" />
            <View className="h-[44px] rounded-control bg-muted" />
            <View className="h-[52px] rounded-full bg-muted" />
          </View>
        ) : signedIn ? (
          <SignedIn email={email} />
        ) : (
          <View className="gap-group">
            <SignInForm key={initial} initial={initial} />
            <Links />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
