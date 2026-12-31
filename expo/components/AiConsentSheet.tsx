import { SymbolView } from "expo-symbols";
import { type ReactElement, useCallback, useRef, useState } from "react";
import { Keyboard, Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { allowConsent, forgetConsent, readConsent } from "@/lib/ai-consent";
import { allowed, CONSENT_ALLOW, CONSENT_COPY, CONSENT_DECLINE, CONSENT_NOTE, type Purpose } from "@/lib/ai-consent-rule";
import { ApiError } from "@/lib/api.gen";
import { tick } from "@/lib/haptics";
import { READABLE_WIDTH } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { useWho } from "@/lib/who";

/** The server's answer when a request arrived without the person's go-ahead: nothing was sent on. */
export function consentRefused(error: unknown): boolean {
  return error instanceof ApiError && error.status === 412;
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <View className="gap-[2px]">
      <Text className="text-[13px] font-semibold text-muted-foreground">{label}</Text>
      <Text className="text-[16px] text-foreground" style={{ lineHeight: 22 }}>
        {children}
      </Text>
    </View>
  );
}

/**
 * Asks before the first time something of the person's is sent to an outside AI service.
 * `ensure()` answers true only once the server holds their go-ahead for this use; render `sheet`
 * beside the control that sends. "Not now" leaves everything else in the app as it was.
 */
export function useAiConsent(purpose: Purpose): { ensure: () => Promise<boolean>; sheet: ReactElement; problem: string | null } {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const c = useThemeColors();
  const { userId } = useWho();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const answer = useRef<((ok: boolean) => void) | null>(null);
  const copy = CONSENT_COPY[purpose];

  const ensure = useCallback(async () => {
    if (!userId) return false;
    setProblem(null);
    try {
      if (allowed(await readConsent(userId), purpose)) return true;
    } catch {
      forgetConsent();
      setProblem("Sláinte could not check your AI setting. Check your connection and try again.");
      return false;
    }
    Keyboard.dismiss();
    setFailed(false);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
    });
  }, [userId, purpose]);

  const close = (ok: boolean) => {
    setOpen(false);
    setBusy(false);
    answer.current?.(ok);
    answer.current = null;
  };

  const allow = async () => {
    if (busy || !userId) return;
    tick();
    setBusy(true);
    setFailed(false);
    try {
      close(allowed(await allowConsent(userId, purpose), purpose));
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };

  const sheet = (
    <Modal transparent animationType="slide" visible={open} onRequestClose={() => close(false)}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable accessibilityLabel={CONSENT_DECLINE} accessibilityRole="button" className="flex-1" onPress={() => (busy ? undefined : close(false))} />
        <View
          testID="ai-consent-sheet"
          accessibilityViewIsModal
          className="w-full self-center rounded-t-[28px] bg-card"
          style={{ maxWidth: READABLE_WIDTH, maxHeight: height - insets.top - 24, paddingBottom: insets.bottom + 16 }}
        >
          <ScrollView bounces={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, gap: 16 }}>
            <View className="flex-row items-center gap-item">
              <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-primary">
                <SymbolView {...symbolProps("sparkles")} tintColor={c.primaryForeground} size={22} />
              </View>
              <Text accessibilityRole="header" className="flex-1 text-[22px] font-extrabold text-primary" style={{ lineHeight: 27 }}>
                {copy.title}
              </Text>
            </View>
            <View className="gap-item rounded-card bg-secondary p-inset">
              <Fact label="What is sent">{copy.sent}</Fact>
              <Fact label="Who processes it">{copy.processor}</Fact>
              <Fact label="Why">{copy.reason}</Fact>
            </View>
            <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              {CONSENT_NOTE}
            </Text>
            {failed ? (
              <Text className="text-[15px] font-semibold text-destructive">That did not go through. Check your connection and try again.</Text>
            ) : null}
            <View className="gap-inline">
              <Button
                disabled={busy}
                accessibilityState={{ disabled: busy, busy }}
                className={`min-h-[50px] rounded-full ${busy ? "opacity-60" : ""}`}
                onPress={() => void allow()}
              >
                {CONSENT_ALLOW}
              </Button>
              <Button variant="ghost" disabled={busy} className="min-h-[48px] rounded-full" onPress={() => close(false)}>
                {CONSENT_DECLINE}
              </Button>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return { ensure, sheet, problem };
}
