import { SymbolView } from "expo-symbols";
import * as WebBrowser from "expo-web-browser";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { tick } from "@/lib/haptics";
import { canOpenLink, linkCredit, linkFacts, linkLabel, linkSite, type RecipeLink } from "@/lib/recipe-links";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/**
 * A recipe that lives on someone else's page: its name, who wrote it and the facts that page states.
 * It has no picture and no ingredients, because none were copied; a tap opens the page itself.
 */
export const LinkCard = memo(function LinkCard({ link }: { link: RecipeLink }) {
  const c = useThemeColors();
  const toast = useToast();
  const facts = linkFacts(link);
  const open = () => {
    tick();
    const failed = () => toast.show({ message: "That page could not be opened." });
    if (!canOpenLink(link.url)) return failed();
    void WebBrowser.openBrowserAsync(link.url).catch(failed);
  };
  return (
    <Pressable
      testID={`recipe-link-${link.id}`}
      accessibilityRole="link"
      accessibilityLabel={linkLabel(link)}
      onPress={open}
      className="min-h-[88px] flex-row items-center gap-item rounded-[20px] border border-border bg-card p-inset active:bg-secondary"
    >
      <View className="flex-1 gap-[6px]">
        <Text className="text-[17px] font-bold text-primary dark:text-foreground" style={{ lineHeight: 22 }}>
          {link.title}
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
          {linkCredit(link)}
        </Text>
        {facts.length ? (
          <View className="flex-row flex-wrap gap-[6px]">
            {facts.map((f) => (
              <View key={f} className="rounded-full bg-secondary px-[8px] py-[3px]">
                <Text className="text-[12px] font-semibold text-secondary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {f}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        <Text className="text-[13px] font-semibold text-primary">{`Opens ${linkSite(link.url)}`}</Text>
      </View>
      <SymbolView {...symbolProps("safari")} tintColor={c.mutedForeground} size={20} />
    </Pressable>
  );
});

/** Cards in the shape of what is coming. */
export function LinkSkeleton() {
  return (
    <View className="min-h-[88px] justify-center gap-stack rounded-[20px] bg-muted p-inset">
      <View className="h-[14px] w-3/4 rounded-full bg-card" />
      <View className="h-[12px] w-1/2 rounded-full bg-card" />
    </View>
  );
}
