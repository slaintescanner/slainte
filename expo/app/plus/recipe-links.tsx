import { Redirect, Stack, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MemberNote } from "@/components/MemberScreen";
import { LinkCard, LinkSkeleton } from "@/components/recipes/LinkCard";
import { Pill } from "@/components/recipes/SearchRow";
import { useRecipes } from "@/components/recipes/use-recipes";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { readable } from "@/lib/layout";
import { byStatedProtein, LINK_THEMES, linksIn, pickLinks, themeOf } from "@/lib/recipe-links";
import { useThemeColors } from "@/lib/theme";

// One collection of recipes kept as links: who wrote each, where it lives, and a way to narrow them.
export default function RecipeLinks() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const params = useLocalSearchParams<{ collection?: string; theme?: string }>();
  const { membership } = useAccount();
  const { links, linkCollections, loading, libraryFailed, retry } = useRecipes();
  const [theme, setTheme] = useState<string | null>(() => themeOf(params.theme));

  const collection = linkCollections.find((x) => x.id === params.collection) ?? linkCollections.find((x) => x.id === "irish") ?? null;
  const all = useMemo(() => (collection ? byStatedProtein(linksIn(links, collection.id)) : []), [links, collection]);
  const found = useMemo(() => pickLinks(all, theme), [all, theme]);
  // Only the themes this collection has, each with its real count.
  const themes = useMemo(() => LINK_THEMES.map((t) => ({ ...t, count: pickLinks(all, t.id).length })).filter((t) => t.count > 0), [all]);

  // The list is the owner's for now; anyone else has their recipe book.
  if (membership && !(membership.isMember && membership.recipeLibrary)) return <Redirect href="/plus/recipes" />;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{ headerShown: true, title: "", headerBackTitle: "Recipes", headerShadowVisible: false, headerTintColor: c.primary, headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined }}
      />
      <FlatList
        testID="recipe-links"
        data={loading ? [] : found}
        keyExtractor={(l) => l.id}
        renderItem={({ item }) => (
          <View className="px-margin">
            <LinkCard link={item} />
          </View>
        )}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, gap: 12, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={
          <View className="gap-item pb-stack">
            <View className="gap-stack px-margin">
              <Text accessibilityRole="header" className="text-[28px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 34, letterSpacing: -0.4 }}>
                {collection?.title ?? "Irish recipes"}
              </Text>
              {collection ? (
                <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
                  {collection.note}
                </Text>
              ) : null}
              {collection?.draft ? (
                <Text testID="recipe-links-draft" className="text-[15px] font-semibold text-muted-foreground">
                  Draft. Only you can see this collection.
                </Text>
              ) : null}
            </View>
            {themes.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
                <Pill testID="links-theme-all" label={`All ${all.length}`} on={theme === null} onPress={() => setTheme(null)} />
                {themes.map((t) => (
                  <Pill key={t.id} testID={`links-theme-${t.id}`} label={`${t.label} ${t.count}`} on={theme === t.id} onPress={() => setTheme(theme === t.id ? null : t.id)} />
                ))}
              </ScrollView>
            ) : null}
            {loading || libraryFailed ? null : (
              <Text testID="recipe-links-total" accessibilityLiveRegion="polite" className="px-margin text-[20px] font-extrabold text-primary dark:text-foreground">
                {`${found.length} ${found.length === 1 ? "recipe" : "recipes"}`}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View className="gap-item px-margin">
              {[0, 1, 2, 3].map((i) => (
                <LinkSkeleton key={i} />
              ))}
            </View>
          ) : libraryFailed ? (
            <MemberNote text="The recipes could not be loaded." onRetry={retry} />
          ) : (
            <View testID="recipe-links-empty" className="items-center gap-item px-margin pt-margin">
              <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
                Nothing here yet.
              </Text>
              {theme ? (
                <Button variant="tinted" className="min-h-[48px] rounded-full px-[24px]" onPress={() => setTheme(null)}>
                  See them all
                </Button>
              ) : null}
            </View>
          )
        }
        ListFooterComponent={
          !loading && !libraryFailed && found.length > 0 ? (
            <Text className="px-margin pt-stack text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              Sláinte links to these recipes and copies nothing from them. Times, calories and protein are the ones each page prints; where a page gives none, none is shown. Check the page itself for allergens.
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}
