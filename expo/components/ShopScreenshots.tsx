import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { scoreShopScreenshots, type ScoreShopScreenshotsOutput } from "@/lib/api.gen";
import { success } from "@/lib/haptics";
import { pickScreenshots, type Screenshot, screenshotsAvailable } from "@/lib/screenshots";
import { symbolProps } from "@/lib/symbols";
import { radius, useThemeColors } from "@/lib/theme";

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
  const c = useThemeColors();
  const [shots, setShots] = useState<Screenshot[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = async () => {
    if (busy) return;
    setError(null);
    let picked: Awaited<ReturnType<typeof pickScreenshots>>;
    try {
      picked = await pickScreenshots();
    } catch {
      setError("Your photos could not be opened. Please try again.");
      return;
    }
    if (picked === null) return;
    if (picked === "unusable") {
      setError("Those images are too large to send. Try a plain screenshot.");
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
    } catch {
      setError("The screenshots could not be sent. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View className="gap-item bg-card p-inset" style={{ borderRadius: radius.hero }}>
      <View className="flex-row items-center gap-stack">
        <SymbolView {...symbolProps("photo.on.rectangle", { android: "photo_library" })} tintColor={c.primary} size={22} />
        <Text className="flex-1 text-[17px] font-semibold text-foreground">Score it from screenshots</Text>
      </View>
      <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {screenshotsAvailable
          ? "Screenshot this product’s name, its ingredients and its nutrition table on the shop page, then add them here. Up to three."
          : "Update Sláinte to score a product from screenshots of its page."}
      </Text>
      {shots.length > 0 ? (
        <View className="flex-row gap-item">
          {shots.map((s, i) => (
            <Image
              key={s.uri}
              source={{ uri: s.uri }}
              style={{ width: 64, height: 96, borderRadius: radius.control }}
              contentFit="cover"
              accessibilityLabel={`Screenshot ${i + 1}`}
            />
          ))}
        </View>
      ) : null}
      {error ? <Text className="text-[15px] font-semibold text-destructive">{error}</Text> : null}
      {screenshotsAvailable ? (
        <Button className={`rounded-full ${busy ? "opacity-60" : ""}`} disabled={busy} onPress={() => void add()}>
          {busy ? "Reading the screenshots, a few seconds" : shots.length > 0 ? "Choose other screenshots" : "Add screenshots"}
        </Button>
      ) : null}
    </View>
  );
}
