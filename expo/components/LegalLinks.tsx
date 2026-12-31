import { Pressable, Text, View } from "react-native";

import { useToast } from "@/components/ui/Toast";
import { legalLinks } from "@/lib/legal";
import { openLink } from "@/lib/links";

/** Privacy Policy and Terms of Use, small, under the way in. Each opens over the app and closes back to it. */
export function LegalLinks() {
  const toast = useToast();
  return (
    <View className="mx-margin mt-item flex-row flex-wrap items-center justify-center gap-inline">
      {legalLinks.map(({ link, label }, i) => (
        <View key={link} className="flex-row items-center gap-inline">
          {i > 0 ? <View className="h-[3px] w-[3px] rounded-full bg-muted-foreground" /> : null}
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={label}
            accessibilityHint="Opens over the app"
            onPress={() => {
              void openLink(link).then((ok) => {
                if (!ok) toast.show({ message: "That page could not be opened" });
              });
            }}
            className="min-h-[44px] min-w-[44px] items-center justify-center px-[10px] active:opacity-60"
          >
            <Text className="text-[13px] font-semibold text-primary underline">{label}</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
