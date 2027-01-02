import { Image } from "expo-image";
import { useState } from "react";
import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { AiOff } from "@/components/AiOff";
import { consentFor, forgetConsent, switchedOff, useConsent } from "@/lib/ai-consent";
import { CONSENT_UNKNOWN } from "@/lib/ai-consent-rule";
import { scoreShopScreenshots, type ScoreShopScreenshotsOutput } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { pickScreenshots, type Screenshot, screenshotsAvailable } from "@/lib/screenshots";
import { radius } from "@/lib/theme";

/**
 * For a shop page Sláinte could not score by itself: the shopper picks screenshots of the page that
 * show the product's name, ingredients and nutrition, and they are read and scored at once, by the
 * same reader as a photographed pack. Nothing is scored that the screenshots do not show.
 */
export function ShopScreenshots({
  url,
  name,
  onScored,
}: {
  url: string;
  name: string;
  onScored: (result: ScoreShopScreenshotsOutput) => void;
}) {
  const [shots, setShots] = useState<Screenshot[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { userId, on } = useConsent("shop_screenshots");

  const add = async () => {
    if (busy) return;
    setError(null);
    // Nothing is picked or sent unless this person has turned screenshot reading on.
    try {
      if (!(await consentFor(userId, "shop_screenshots"))) return;
    } catch {
      setError(CONSENT_UNKNOWN);
      return;
    }
    let picked: Awaited<ReturnType<typeof pickScreenshots>>;
    try {
      picked = await pickScreenshots();
    } catch {
      setError("Your photos could not be opened. Please try again.");
      return;
    }
    if (picked === null) return;
    if (picked === "unusable") {
      setError("Those images could not be used. Try a plain screenshot.");
      return;
    }
    // Picking them is the ask: they are read straight away.
    setShots(picked);
    setBusy(true);
    try {
      const result = await scoreShopScreenshots({
        url: url.slice(0, 2000),
        ...(name ? { name: name.slice(0, 400) } : {}),
        images: picked.map((p) => p.data),
      });
      if (result.status === "scored" && result.score !== null && result.name) {
        success();
        onScored(result);
        return;
      }
      setError(result.message ?? "Those screenshots could not be read. Try clearer ones.");
    } catch (failure) {
      if (switchedOff(failure)) {
        // Off on the account after all, so nothing was read: ask afresh and show the way to the switch.
        forgetConsent();
        return;
      }
      setError("The screenshots could not be sent. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!screenshotsAvailable) return null;
  if (on === false) return <AiOff purpose="shop_screenshots" />;
  return (
    <View className="gap-stack">
      {shots.length > 0 ? (
        <View className="flex-row gap-item">
          {shots.map((s, i) => (
            <Image
              key={s.uri}
              source={{ uri: s.uri }}
              style={{ width: 48, height: 72, borderRadius: radius.control }}
              contentFit="cover"
              accessibilityLabel={`Screenshot ${i + 1}`}
            />
          ))}
        </View>
      ) : null}
      {error ? (
        <Text className="text-[15px] font-semibold text-destructive" style={{ lineHeight: 21 }}>
          {error}
        </Text>
      ) : null}
      <Button
        className={`rounded-full ${busy ? "opacity-60" : ""}`}
        disabled={busy}
        onPress={() => void add()}
      >
        {busy
          ? "Reading, a few seconds"
          : shots.length > 0
            ? "Try other screenshots"
            : "Score from screenshots"}
      </Button>
    </View>
  );
}
