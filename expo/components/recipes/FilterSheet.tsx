import { SymbolView } from "expo-symbols";
import { type ReactNode, useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { readable } from "@/lib/layout";
import { useReduceMotion } from "@/lib/motion";
import { AVOID, DIETS, type Filters, KCAL, MEALS, NO_FILTERS, pick, PROTEINS, type RecipeEntry, SORTS, TIMES } from "@/lib/recipe-filter";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View className="gap-item">
      <View className="gap-inline">
        <Text accessibilityRole="header" className="text-[20px] font-extrabold text-primary dark:text-foreground">
          {title}
        </Text>
        {note ? (
          <Text className="text-[14px] text-muted-foreground" style={{ lineHeight: 19 }}>
            {note}
          </Text>
        ) : null}
      </View>
      <View className="flex-row flex-wrap justify-between gap-y-[8px]">{children}</View>
    </View>
  );
}

/** One choice. `radio` when only one of the group can be on. Two to a row, or the whole row for a long name. */
function Choice({ label, on, onPress, radio = false, wide = false, testID }: { label: string; on: boolean; onPress: () => void; radio?: boolean; wide?: boolean; testID: string }) {
  const c = useThemeColors();
  return (
    <Pressable
      testID={testID}
      accessibilityRole={radio ? "radio" : "checkbox"}
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      className={cn("min-h-[48px] flex-row items-center gap-stack rounded-[16px] border-2 px-[12px] py-[8px] active:opacity-70", wide ? "w-full" : "w-[48.5%]", on ? "border-primary bg-secondary" : "border-border bg-card")}
    >
      <Text className="flex-1 text-[15px] font-semibold text-primary dark:text-foreground">{label}</Text>
      {on ? <SymbolView {...symbolProps("checkmark")} tintColor={c.primary} size={16} /> : null}
    </Pressable>
  );
}

const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function Sheet({ all, filters, onClose, onApply }: { all: RecipeEntry[]; filters: Filters; onClose: () => void; onApply: (f: Filters) => void }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const [f, setF] = useState(filters);
  const set = (patch: Partial<Filters>) => setF((now) => ({ ...now, ...patch }));
  const count = useMemo(() => pick(all, f).length, [all, f]);

  return (
    <View testID="recipes-filters" accessibilityViewIsModal className="flex-1 overflow-hidden rounded-t-[28px] bg-background" style={{ marginTop: insets.top + 8 }}>
      <View className="flex-row items-center border-b border-border px-margin py-stack">
        <Text accessibilityRole="header" className="flex-1 text-[24px] font-extrabold text-primary dark:text-foreground">
          Filters
        </Text>
        <Pressable testID="recipes-filters-close" accessibilityRole="button" accessibilityLabel="Close filters" onPress={onClose} className="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-70">
          <SymbolView {...symbolProps("xmark")} tintColor={c.primary} size={18} />
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ ...readable, padding: 20, gap: 32 }}>
        <Group title="Sort by">
          {SORTS.map((s) => (
            <Choice key={s.id} testID={`sort-${s.id}`} radio label={s.label} on={f.sort === s.id} onPress={() => set({ sort: s.id })} />
          ))}
        </Group>
        <Group title="Meal">
          {MEALS.map((m) => (
            <Choice key={m.id} testID={`meal-${m.id}`} label={m.label} on={f.meals.includes(m.id)} onPress={() => set({ meals: flip(f.meals, m.id) })} />
          ))}
        </Group>
        <Group title="Dietary preference" note="Keto here means 10 g of carbs or less a serving, with at least half the calories from fat.">
          {DIETS.map((d) => (
            <Choice key={d.id} testID={`diet-${d.id}`} label={d.label} on={f.diets.includes(d.id)} onPress={() => set({ diets: flip(f.diets, d.id) })} />
          ))}
        </Group>
        <Group
          title="Allergens to avoid"
          note="Leaves out recipes that contain it, recipes where a pack might, and recipes nobody has checked. This is not a promise that a recipe is safe for an allergy. Read every pack, and keep boards, pans and hands clean between foods."
        >
          {AVOID.map((a) => (
            <Choice key={a.id} testID={`avoid-${a.id}`} wide={a.id === "gluten"} label={a.label} on={f.avoid.includes(a.id)} onPress={() => set({ avoid: flip(f.avoid, a.id) })} />
          ))}
        </Group>
        <Group title="Calories a serving" note="Estimates, worked out from the ingredients.">
          {KCAL.map((k) => (
            <Choice key={k.id} testID={`kcal-${k.id}`} label={k.label} on={f.kcal.includes(k.id)} onPress={() => set({ kcal: flip(f.kcal, k.id) })} />
          ))}
        </Group>
        <Group title="Longest time" note="From starting to eating, oven time included.">
          {TIMES.map((t) => (
            <Choice key={t.value} testID={`time-${t.value}`} radio label={t.label} on={f.maxMinutes === t.value} onPress={() => set({ maxMinutes: f.maxMinutes === t.value ? null : t.value })} />
          ))}
        </Group>
        <Group title="Least protein a serving">
          {PROTEINS.map((p) => (
            <Choice key={p} testID={`protein-${p}`} radio label={`${p} g or more`} on={f.minProtein === p} onPress={() => set({ minProtein: f.minProtein === p ? null : p })} />
          ))}
        </Group>
        <Group title="Show only">
          <Choice testID="only-irish" label="Irish favourites" on={f.irish} onPress={() => set({ irish: !f.irish })} />
          <Choice testID="only-saved" label="Saved" on={f.saved} onPress={() => set({ saved: !f.saved })} />
        </Group>
      </ScrollView>

      <View className="flex-row items-center gap-stack border-t border-border bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
        <Button testID="recipes-reset" variant="ghost" className="min-h-[52px] px-[20px]" onPress={() => setF({ ...NO_FILTERS, text: f.text })}>
          Reset
        </Button>
        <Button testID="recipes-show" className={cn("min-h-[52px] flex-1 rounded-full", count === 0 ? "opacity-50" : "")} disabled={count === 0} accessibilityState={{ disabled: count === 0 }} onPress={() => onApply(f)}>
          {count === 0 ? "No recipes match" : `Show ${count} ${count === 1 ? "recipe" : "recipes"}`}
        </Button>
      </View>
    </View>
  );
}

/** Every filter on one tall sheet. Nothing changes behind it until Show is pressed; the X leaves things as they were. */
export function FilterSheet({ open, ...rest }: { open: boolean; all: RecipeEntry[]; filters: Filters; onClose: () => void; onApply: (f: Filters) => void }) {
  const still = useReduceMotion();
  return (
    <Modal visible={open} transparent statusBarTranslucent navigationBarTranslucent animationType={still ? "none" : "slide"} onRequestClose={rest.onClose}>
      <View className="flex-1 bg-black/40">{open ? <Sheet {...rest} /> : null}</View>
    </Modal>
  );
}
