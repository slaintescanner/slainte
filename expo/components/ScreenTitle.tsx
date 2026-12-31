import type { ReactNode } from "react";
import { Text, View } from "react-native";

/** The centred page title and lead the site's signed-in pages open with. `mark` is a handwritten
 * word that finishes the title on the same line, resting on its baseline. */
export function ScreenTitle({ title, lead, mark, label }: { title: string; lead?: string | undefined; mark?: ReactNode; label?: string | undefined }) {
  const heading = (
    <Text accessibilityRole="header" accessibilityLabel={label} className="text-center text-[28px] font-extrabold text-primary" style={{ lineHeight: 34, letterSpacing: -0.4 }}>
      {title}
    </Text>
  );
  return (
    <View className="items-center gap-stack px-margin pb-group">
      {mark ? (
        <View className="flex-row flex-wrap items-end justify-center gap-[6px]">
          {heading}
          {mark}
        </View>
      ) : (
        heading
      )}
      {lead ? (
        <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
          {lead}
        </Text>
      ) : null}
    </View>
  );
}
