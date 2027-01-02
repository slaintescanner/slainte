import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo } from "react";
import { FlatList, Pressable, Text, useWindowDimensions, View } from "react-native";

import { MemberNote, MemberScreen } from "@/components/MemberScreen";
import { READABLE_WIDTH } from "@/lib/layout";
import { byStatedProtein, type LinkCollection, linksIn, type RecipeLink } from "@/lib/recipe-links";
import { matches, pick, presetFilters, RAILS, type RecipeEntry, railRecipes, recipeOfDay, SEARCHES } from "@/lib/recipe-filter";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { LinkCard } from "./LinkCard";
import { factsLabel, Heart, openRecipe, RecipeFacts, RecipePhoto, RecipeTile, TileSkeleton } from "./RecipeTile";
import { QuickPills, SearchRow } from "./SearchRow";
import { useRecipes } from "./use-recipes";

const TILE = 156;

const results = (params: { preset?: string; focus?: string; filter?: string }) => router.push({ pathname: "/plus/recipe-search", params });

// The same cut-out look as the dishes, each on its own soft colour.
const LOOK: Record<(typeof SEARCHES)[number]["id"], { tint: string; image: number }> = {
  vegetarian: { tint: "bg-[#fde6e1] dark:bg-[#3b2623]", image: require("../../assets/recipes/search-vegetarian.webp") },
  vegan: { tint: "bg-[#fdebd2] dark:bg-[#3a2c1a]", image: require("../../assets/recipes/search-vegan.webp") },
  pescatarian: { tint: "bg-[#dfeef8] dark:bg-[#1d2e3a]", image: require("../../assets/recipes/search-pescatarian.webp") },
  "pork-free": { tint: "bg-[#fbf1c9] dark:bg-[#373018]", image: require("../../assets/recipes/search-pork-free.webp") },
  keto: { tint: "bg-[#e4f3d3] dark:bg-[#26341a]", image: require("../../assets/recipes/search-keto.webp") },
  desserts: { tint: "bg-[#fbe2ec] dark:bg-[#3a2330]", image: require("../../assets/recipes/search-desserts.webp") },
};

function Heading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="px-margin text-[24px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 30, letterSpacing: -0.3 }}>
      {children}
    </Text>
  );
}

function Today({ recipe, width }: { recipe: RecipeEntry; width: number }) {
  return (
    <View className="mx-margin" testID="recipe-of-the-day">
      <Pressable accessibilityRole="button" accessibilityLabel={`Recipe of the day. ${factsLabel(recipe)}`} onPress={() => openRecipe(recipe.id)} className="overflow-hidden rounded-[28px] border border-border bg-card active:opacity-90">
        <View className="items-center bg-secondary">
          <RecipePhoto recipe={recipe} size={Math.min(width - 40, 300)} radius={0} />
        </View>
        <View className="gap-stack p-margin">
          <Text className="text-[15px] font-semibold text-muted-foreground">Recipe of the day</Text>
          <Text className="text-[24px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 29, letterSpacing: -0.3 }}>
            {recipe.title}
          </Text>
          <RecipeFacts recipe={recipe} />
        </View>
      </Pressable>
      <Heart recipe={recipe} className="absolute right-[10px] top-[10px]" />
    </View>
  );
}

function Searches({ entries, width }: { entries: RecipeEntry[]; width: number }) {
  // On a narrow phone the longest name needs the room more than the picture does.
  const narrow = width < 360;
  return (
    <View className="gap-item">
      <Heading>Popular searches</Heading>
      <View className="flex-row flex-wrap justify-between gap-y-[10px] px-margin">
        {SEARCHES.map((s) => {
          const f = presetFilters(s.id);
          const count = entries.filter((r) => matches(r, f)).length;
          return (
            <Pressable
              key={s.id}
              testID={`recipes-search-${s.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${s.label}, ${count} ${count === 1 ? "recipe" : "recipes"}`}
              onPress={() => results({ preset: s.id })}
              className={cn("min-h-[60px] w-[48.5%] flex-row items-center gap-[6px] rounded-[20px] py-[8px] pl-[10px] pr-[4px] active:opacity-70", LOOK[s.id].tint)}
            >
              <Image source={LOOK[s.id].image} style={narrow ? { width: 28, height: 28 } : { width: 40, height: 40 }} contentFit="contain" accessible={false} />
              <Text className={cn("flex-1 font-bold", narrow ? "text-[14px]" : "text-[15px]", "text-primary dark:text-foreground")}>{s.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Rail({ rail, index, entries }: { rail: (typeof RAILS)[number]; index: number; entries: RecipeEntry[] }) {
  const c = useThemeColors();
  const { found, shown } = useMemo(() => {
    const f = presetFilters(rail.id);
    const found = pick(entries, f);
    return { found, shown: railRecipes(found, index, f.sort, new Date()) };
  }, [rail.id, index, entries]);
  if (found.length === 0 && rail.id !== "saved") return null;
  return (
    <View testID={`recipes-rail-${rail.id}`} className="gap-item">
      <View className="min-h-[44px] flex-row items-center pr-margin">
        <View className="flex-1 flex-row items-baseline">
          <Text accessibilityRole="header" className="pl-margin text-[24px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 30, letterSpacing: -0.3 }}>
            {rail.title}
          </Text>
          <Text testID={`recipes-count-${rail.id}`} accessibilityLabel={`${found.length} ${found.length === 1 ? "recipe" : "recipes"}`} className="pl-[8px] text-[17px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {found.length}
          </Text>
        </View>
        {found.length > 0 ? (
          <Pressable testID={`recipes-all-${rail.id}`} accessibilityRole="button" accessibilityLabel={`View all, ${rail.title}`} onPress={() => results({ preset: rail.id })} className="min-h-[44px] flex-row items-center gap-[2px] active:opacity-60">
            <Text className="text-[15px] font-bold text-primary">View all</Text>
            <SymbolView {...symbolProps("chevron.right")} tintColor={c.primary} size={14} />
          </Pressable>
        ) : null}
      </View>
      {found.length === 0 ? (
        <Text className="px-margin text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
          Press the heart on a recipe and it is kept here. Recipes you keep from your Agent come here too.
        </Text>
      ) : (
        <FlatList
          horizontal
          data={shown}
          keyExtractor={(r) => r.id}
          renderItem={({ item }) => <RecipeTile recipe={item} width={TILE} />}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}
        />
      )}
    </View>
  );
}

const SHOWN_LINKS = 3;

/** One collection of linked recipes: its name, the real count, the first few and the way to the rest. */
function Links({ collection, links }: { collection: LinkCollection; links: RecipeLink[] }) {
  const c = useThemeColors();
  const all = useMemo(() => byStatedProtein(linksIn(links, collection.id)), [links, collection.id]);
  if (all.length === 0) return null;
  const more = all.length > SHOWN_LINKS;
  return (
    <View testID={`recipes-links-${collection.id}`} className="gap-item">
      <View className="min-h-[44px] flex-row items-center pr-margin">
        <View className="flex-1 flex-row items-baseline">
          <Text accessibilityRole="header" className="shrink pl-margin text-[24px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 30, letterSpacing: -0.3 }}>
            {collection.title}
          </Text>
          <Text testID={`recipes-count-${collection.id}`} accessibilityLabel={`${all.length} ${all.length === 1 ? "recipe" : "recipes"}`} className="pl-[8px] text-[17px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {all.length}
          </Text>
        </View>
        {more ? (
          <Pressable testID={`recipes-all-${collection.id}`} accessibilityRole="button" accessibilityLabel={`View all, ${collection.title}`} onPress={() => router.push({ pathname: "/plus/recipe-links", params: { collection: collection.id } })} className="min-h-[44px] flex-row items-center gap-[2px] active:opacity-60">
            <Text className="text-[15px] font-bold text-primary">View all</Text>
            <SymbolView {...symbolProps("chevron.right")} tintColor={c.primary} size={14} />
          </Pressable>
        ) : null}
      </View>
      <Text className="px-margin text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
        {collection.draft ? `${collection.note} Draft, only you can see it.` : collection.note}
      </Text>
      <View className="gap-item px-margin">
        {all.slice(0, SHOWN_LINKS).map((l) => (
          <LinkCard key={l.id} link={l} />
        ))}
      </View>
    </View>
  );
}

function Waiting() {
  return (
    <View testID="recipes-loading" className="gap-group">
      <View className="mx-margin h-[300px] rounded-[28px] bg-muted" />
      <View className="flex-row gap-item overflow-hidden px-margin">
        {[0, 1, 2].map((i) => (
          <TileSkeleton key={i} width={TILE} />
        ))}
      </View>
    </View>
  );
}

/** The Recipes screen: a search, one recipe for today, and rows to look through. Kept recipes are in Saved. */
export function RecipesHome() {
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const { entries, links, linkCollections, loading, libraryFailed, bookFailed, retry } = useRecipes();
  const today = useMemo(() => recipeOfDay(entries, new Date()), [entries]);
  return (
    <MemberScreen title="Recipes" lead="">
      {() => (
        <View className="gap-group">
          <View className="gap-item">
            <SearchRow count={0} onFilter={() => results({ filter: "1" })}>
              {/* Looks like the field it opens; typing happens on the results screen. */}
              <Pressable testID="recipes-search" accessibilityRole="search" accessibilityLabel="Search recipes" onPress={() => results({ focus: "1" })} className="h-[48px] flex-row items-center gap-stack rounded-full border-2 border-border bg-card px-[16px] active:bg-secondary">
                <SymbolView {...symbolProps("magnifyingglass")} tintColor={c.primary} size={18} />
                <Text className="flex-1 text-[16px] text-muted-foreground" numberOfLines={1}>
                  Search recipes
                </Text>
              </Pressable>
            </SearchRow>
            <QuickPills saved={false} meals={[]} onSaved={() => results({ preset: "saved" })} onMeal={(id) => results({ preset: id })} />
          </View>
          {loading ? (
            <Waiting />
          ) : (
            <>
              {libraryFailed ? <MemberNote text="The recipes could not be loaded." onRetry={retry} /> : null}
              {today ? <Today recipe={today} width={Math.min(width, READABLE_WIDTH)} /> : null}
              {libraryFailed ? null : <Searches entries={entries} width={width} />}
              {linkCollections.map((col) => (
                <Links key={col.id} collection={col} links={links} />
              ))}
              {RAILS.map((rail, i) => (rail.id === "saved" && bookFailed ? <MemberNote key={rail.id} text="Your saved recipes could not be loaded." onRetry={retry} /> : <Rail key={rail.id} rail={rail} index={i} entries={entries} />))}
              {libraryFailed ? null : (
                <Text className="px-margin text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  Calories and protein are estimates for one serving. Recipe pictures are made with AI.
                </Text>
              )}
            </>
          )}
        </View>
      )}
    </MemberScreen>
  );
}
