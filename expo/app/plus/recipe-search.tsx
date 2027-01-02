import { Redirect, Stack, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MemberNote } from "@/components/MemberScreen";
import { FilterSheet } from "@/components/recipes/FilterSheet";
import { RecipeTile, TileSkeleton } from "@/components/recipes/RecipeTile";
import { QuickPills, SearchRow } from "@/components/recipes/SearchRow";
import { useRecipes } from "@/components/recipes/use-recipes";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAccount } from "@/lib/account";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { type Filters, filterCount, NO_FILTERS, pick, presetFilters } from "@/lib/recipe-filter";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const GAP = 12;

// Search results and every View all: one grid, one set of filters. Opened with a preset, the field focused, or the filters open.
export default function RecipeSearch() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const window = useWindowDimensions();
  const params = useLocalSearchParams<{ preset?: string; focus?: string; filter?: string }>();
  const { membership } = useAccount();
  const { entries, loading, libraryFailed, bookFailed, retry } = useRecipes();
  const [filters, setFilters] = useState<Filters>(() => presetFilters(params.preset));
  const [sheet, setSheet] = useState(params.filter === "1");
  const found = useMemo(() => pick(entries, filters), [entries, filters]);

  // The list is the owner's for now; anyone else has their recipe book.
  if (membership && !(membership.isMember && membership.recipeLibrary)) return <Redirect href="/plus/recipes" />;

  const inner = Math.min(window.width, READABLE_WIDTH) - 40;
  const columns = inner >= 520 ? 3 : 2;
  const tile = Math.floor((inner - GAP * (columns - 1)) / columns);
  const set = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const narrowed = filterCount(filters) > 0 || filters.text.trim() !== "";
  // With Saved on, a book that could not be read is not an empty one.
  const broken = libraryFailed || (filters.saved && bookFailed);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <Stack.Screen
        options={{ headerShown: true, title: "", headerBackTitle: "Recipes", headerShadowVisible: false, headerTintColor: c.primary, headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined }}
      />
      <FlatList
        key={columns}
        testID="recipes-results"
        data={loading ? [] : found}
        numColumns={columns}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RecipeTile recipe={item} width={tile} />}
        columnWrapperStyle={{ gap: GAP, paddingHorizontal: 20 }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...readable, gap: 24, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View className="gap-item">
            <SearchRow count={filterCount(filters)} onFilter={() => setSheet(true)}>
              <View className="h-[48px] flex-row items-center gap-stack rounded-full border-2 border-border bg-card pl-[16px] pr-[4px]">
                <SymbolView {...symbolProps("magnifyingglass")} tintColor={c.primary} size={18} />
                <Input
                  testID="recipes-input"
                  className="min-h-[44px] flex-1 bg-transparent px-0 py-0 text-[16px]"
                  value={filters.text}
                  onChangeText={(text) => set({ text })}
                  placeholder="Dish or ingredient"
                  accessibilityLabel="Search recipes"
                  autoFocus={params.focus === "1"}
                  autoCorrect={false}
                  returnKeyType="search"
                  maxLength={80}
                />
                {filters.text ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="Clear the search" onPress={() => set({ text: "" })} className="h-[44px] w-[40px] items-center justify-center active:opacity-60">
                    <SymbolView {...symbolProps("xmark.circle.fill")} tintColor={c.mutedForeground} size={18} />
                  </Pressable>
                ) : null}
              </View>
            </SearchRow>
            <QuickPills
              saved={filters.saved}
              meals={filters.meals}
              onSaved={() => set({ saved: !filters.saved })}
              onMeal={(id) => set({ meals: filters.meals.includes(id) ? filters.meals.filter((m) => m !== id) : [...filters.meals, id] })}
            />
            {loading || broken ? null : (
              <View className="min-h-[44px] flex-row items-center px-margin">
                <Text testID="recipes-total" accessibilityLiveRegion="polite" className="flex-1 text-[20px] font-extrabold text-primary dark:text-foreground">
                  {`${found.length} ${found.length === 1 ? "recipe" : "recipes"}`}
                </Text>
                {narrowed ? (
                  <Pressable testID="recipes-clear" accessibilityRole="button" onPress={() => setFilters({ ...NO_FILTERS, sort: filters.sort })} className="min-h-[44px] justify-center active:opacity-60">
                    <Text className="text-[15px] font-bold text-primary">Clear all</Text>
                  </Pressable>
                ) : null}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="flex-row flex-wrap px-margin" style={{ gap: GAP }}>
              {Array.from({ length: columns * 2 }, (_, i) => (
                <TileSkeleton key={i} width={tile} />
              ))}
            </View>
          ) : broken ? (
            <MemberNote text={libraryFailed ? "The recipes could not be loaded." : "Your saved recipes could not be loaded."} onRetry={retry} />
          ) : (
            <View testID="recipes-empty" className="items-center gap-item px-margin pt-margin">
              <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
                {filters.saved && filterCount(filters) === 1 && !filters.text.trim()
                  ? "Nothing saved yet. Press the heart on a recipe and it is kept here."
                  : "No recipe has all of that. Try fewer filters or another word."}
              </Text>
              <Button variant="tinted" className="min-h-[48px] rounded-full px-[24px]" onPress={() => setFilters(NO_FILTERS)}>
                See every recipe
              </Button>
            </View>
          )
        }
      />
      <FilterSheet
        open={sheet}
        all={entries}
        filters={filters}
        onClose={() => setSheet(false)}
        onApply={(f) => {
          setFilters(f);
          setSheet(false);
        }}
      />
    </KeyboardAvoidingView>
  );
}
