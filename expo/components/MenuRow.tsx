import { SymbolView } from "expo-symbols";
import { Pressable, Text } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

/** One row of a menu card: a label, an optional detail and a chevron. */
export function MenuRow({ label, detail, onPress, last }: { label: string; detail?: string | undefined; onPress: () => void; last?: boolean }) {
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
