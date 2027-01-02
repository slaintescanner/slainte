import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { MEALS } from "@/lib/recipe-filter";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** The search field's place and the filter button beside it, which says how many filters are on. */
export function SearchRow({ children, count, onFilter }: { children: ReactNode; count: number; onFilter: () => void }) {
  const c = useThemeColors();
  return (
    <View className="flex-row items-center gap-stack px-margin">
      <View className="flex-1">{children}</View>
      <Pressable
        testID="recipes-filter"
        accessibilityRole="button"
        accessibilityLabel={count ? `Filters, ${count} on` : "Filters"}
        onPress={onFilter}
        className={cn("h-[48px] min-w-[48px] flex-row items-center justify-center gap-[6px] rounded-full border-2 bg-card px-[12px] active:bg-secondary", count ? "border-primary" : "border-border")}
      >
        <SymbolView {...symbolProps("slider.horizontal.3")} tintColor={c.primary} size={20} />
        {count ? (
          <Text className="text-[15px] font-bold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
            {count}
          </Text>
        ) : null}
      </Pressable>
    </View>
  );
}

export function Pill({ label, on, onPress, testID }: { label: string; on: boolean; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      className={cn("min-h-[44px] justify-center rounded-full border-2 px-[14px] active:opacity-70", on ? "border-primary bg-secondary" : "border-border bg-card")}
    >
      <Text className="text-[15px] font-semibold text-primary dark:text-foreground">{label}</Text>
    </Pressable>
  );
}

/** Saved and the meals, one tap each. */
export function QuickPills({ saved, meals, onSaved, onMeal }: { saved: boolean; meals: string[]; onSaved: () => void; onMeal: (id: string) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
      <Pill testID="recipes-pill-saved" label="Saved" on={saved} onPress={onSaved} />
      {MEALS.map((m) => (
        <Pill key={m.id} testID={`recipes-pill-${m.id}`} label={m.label} on={meals.includes(m.id)} onPress={() => onMeal(m.id)} />
      ))}
    </ScrollView>
  );
}
