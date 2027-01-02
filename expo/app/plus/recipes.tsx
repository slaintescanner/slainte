import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { RecipeCard } from "@/components/agent/Cards";
import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { RecipesHome } from "@/components/recipes/RecipesHome";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useAccount } from "@/lib/account";
import { tick } from "@/lib/haptics";
import { dropRecipe, type SavedRecipe, useRecipeBook } from "@/lib/recipe-book";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

/** One kept recipe: press it to open the whole recipe, with a way to take it out again. */
function Kept({ recipe, open, onToggle }: { recipe: SavedRecipe; open: boolean; onToggle: () => void }) {
  const c = useThemeColors();
  const toast = useToast();
  const facts = `${recipe.minutes} minutes, ${recipe.perServing.kcal} kcal and ${recipe.perServing.protein} g protein a serving`;
  return (
    <View testID="recipe-row" className="mx-margin mb-item overflow-hidden rounded-[28px] bg-card">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${recipe.title}, ${facts}`}
        onPress={() => {
          tick();
          onToggle();
        }}
        className="min-h-[64px] flex-row items-center gap-item px-margin py-inset active:opacity-70"
      >
        <View className="flex-1">
          <Text className="text-[20px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 26 }}>
            {recipe.title}
          </Text>
          <Text className="text-[15px] text-muted-foreground">{facts}</Text>
        </View>
        <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} tintColor={c.mutedForeground} size={18} />
      </Pressable>
      {open ? (
        <View className="gap-item border-border px-margin py-inset" style={{ borderTopWidth: hairline }}>
          <RecipeCard recipe={recipe} saved />
          <Button
            variant="ghost"
            className="min-h-[44px]"
            onPress={() => {
              const { id: _id, savedAt: _savedAt, ...details } = recipe;
              const restore = dropRecipe(recipe.id);
              toast.show({
                message: "Removed from your recipe book",
                action: { label: "Undo", onPress: () => void restore(details).catch(() => toast.show({ message: "That recipe could not be put back." })) },
              });
            }}
          >
            Remove from recipe book
          </Button>
        </View>
      ) : null}
    </View>
  );
}

/** Nothing kept yet: says where recipes come from and goes there. */
function FirstRecipe() {
  const c = useThemeColors();
  return (
    <View testID="recipes-first" className="mx-margin items-center gap-item rounded-[28px] bg-card p-margin">
      <View className="h-[56px] w-[56px] items-center justify-center rounded-full bg-secondary">
        <SymbolView {...symbolProps("book", { android: "menu_book" })} tintColor={c.primary} size={26} />
      </View>
      <Text accessibilityRole="header" className="text-center text-[22px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 28 }}>
        Your recipe book is empty
      </Text>
      <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
        Ask your Agent for a recipe, such as a quick chicken dinner for two, then press Add to recipe book under it.
      </Text>
      <Button className="min-h-[48px] self-stretch rounded-full" onPress={() => router.push("/(tabs)/agent")}>
        Ask for a recipe
      </Button>
    </View>
  );
}

/** Recipes: the full screen where it is open to this person, otherwise the recipe book every member has. */
export default function Recipes() {
  const { membership } = useAccount();
  return membership?.isMember && membership.recipeLibrary ? <RecipesHome /> : <RecipeBook />;
}

function RecipeBook() {
  const { recipes, loaded, failed, refresh } = useRecipeBook();
  useFocusEffect(useCallback(() => refresh(), [refresh]));
  const [open, setOpen] = useState<string | null>(null);

  return (
    <MemberScreen title="Recipe book" lead="The recipes you kept from your Agent. Press one to cook it." back="Account">
      {() =>
        !loaded ? (
          failed ? (
            <MemberNote text="Your recipe book could not be loaded." onRetry={refresh} />
          ) : (
            <MemberSkeleton />
          )
        ) : recipes.length === 0 ? (
          <FirstRecipe />
        ) : (
          <View>
            {recipes.map((recipe) => (
              <Kept key={recipe.id} recipe={recipe} open={open === recipe.id} onToggle={() => setOpen(open === recipe.id ? null : recipe.id)} />
            ))}
          </View>
        )
      }
    </MemberScreen>
  );
}
