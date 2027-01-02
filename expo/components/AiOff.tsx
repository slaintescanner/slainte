import { router } from "expo-router";
import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { CONSENT_COPY, type Purpose } from "@/lib/ai-consent-rule";

/**
 * Shown in place of sending, while a use's AI switch is off: what is off and a link to the switch.
 * The yes itself is only ever given in Settings, beside what that use sends and to whom.
 */
export function AiOff({ purpose, className }: { purpose: Purpose; className?: string }) {
  return (
    <View testID={`ai-off-${purpose}`} className={`gap-stack ${className ?? ""}`}>
      <Text accessibilityLiveRegion="polite" className="text-[15px] text-foreground" style={{ lineHeight: 21 }}>
        {CONSENT_COPY[purpose].off}
      </Text>
      <Button variant="tinted" className="min-h-[44px] self-start rounded-full" onPress={() => router.push("/settings")}>
        Open Settings
      </Button>
    </View>
  );
}
