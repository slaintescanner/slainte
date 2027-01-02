import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { memo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { type RecipeEntry, timeText } from "@/lib/recipe-filter";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { useKeep } from "./use-recipes";

/** The dish on the app's own soft ground, so every picture looks the same in light and dark. An Agent recipe has none. */
export function RecipePhoto({ recipe, size, radius = 20 }: { recipe: RecipeEntry; size: number; radius?: number }) {
  const c = useThemeColors();
  const [broken, setBroken] = useState(false);
  return (
    <View className="items-center justify-center bg-secondary" style={{ width: size, height: size, borderRadius: radius }}>
      {recipe.photo && !broken ? (
        <Image source={{ uri: recipe.photo }} style={{ width: size * 0.9, height: size * 0.9 }} contentFit="contain" transition={160} onError={() => setBroken(true)} accessible={false} />
      ) : (
        <SymbolView {...symbolProps("fork.knife")} tintColor={c.mutedForeground} size={Math.round(size * 0.24)} />
      )}
    </View>
  );
}

export function Heart({ recipe, className }: { recipe: RecipeEntry; className?: string }) {
  const c = useThemeColors();
  const { kept, ready, toggle } = useKeep(recipe);
  return (
    <Pressable
      testID={`recipe-heart-${recipe.id}`}
      accessibilityRole="button"
      accessibilityLabel={kept ? `Remove ${recipe.title} from Saved` : `Save ${recipe.title}`}
      accessibilityState={{ selected: kept, disabled: !ready }}
      disabled={!ready}
      onPress={toggle}
      className={cn("h-[44px] w-[44px] items-center justify-center active:opacity-60", className)}
    >
      <View className="h-[32px] w-[32px] items-center justify-center rounded-full bg-card">
        <SymbolView {...symbolProps(kept ? "heart.fill" : "heart")} tintColor={c.primary} size={18} />
      </View>
    </Pressable>
  );
}

/** Time, calories and protein. The figures are estimates for one serving, and left out when there are none. */
export function RecipeFacts({ recipe, center = false }: { recipe: RecipeEntry; center?: boolean }) {
  const { kcal, protein } = recipe.perServing;
  const facts = [timeText(recipe.minutes), ...(kcal > 0 ? [`${kcal} kcal`, `${protein} g protein`] : [])];
  return (
    <View className={cn("flex-row flex-wrap gap-[6px]", center ? "justify-center" : "")}>
      {facts.map((f) => (
        <View key={f} className="rounded-full bg-secondary px-[8px] py-[3px]">
          <Text className="text-[12px] font-semibold text-secondary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
            {f}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function factsLabel(recipe: RecipeEntry): string {
  const { kcal, protein } = recipe.perServing;
  return `${recipe.title}, ${recipe.minutes} minutes${kcal > 0 ? `, about ${kcal} calories and ${protein} grams of protein a serving` : ""}`;
}

export const openRecipe = (id: string) => router.push({ pathname: "/plus/recipe/[id]", params: { id } });

/** One recipe: its picture with a heart, the name and its figures. The heart is a control of its own. */
export const RecipeTile = memo(function RecipeTile({ recipe, width }: { recipe: RecipeEntry; width: number }) {
  return (
    <View testID="recipe-tile" style={{ width }}>
      <Pressable accessibilityRole="button" accessibilityLabel={factsLabel(recipe)} onPress={() => openRecipe(recipe.id)} className="gap-stack active:opacity-80">
        <RecipePhoto recipe={recipe} size={width} />
        <Text className="text-[16px] font-bold text-primary dark:text-foreground" style={{ lineHeight: 20 }} numberOfLines={2}>
          {recipe.title}
        </Text>
        <RecipeFacts recipe={recipe} />
      </Pressable>
      <Heart recipe={recipe} className="absolute right-[2px] top-[2px]" />
    </View>
  );
});

/** Tiles in the shape of what is coming. */
export function TileSkeleton({ width }: { width: number }) {
  return (
    <View className="gap-stack" style={{ width }}>
      <View className="rounded-[20px] bg-muted" style={{ width, height: width }} />
      <View className="h-[14px] w-4/5 rounded-full bg-muted" />
      <View className="h-[14px] w-1/2 rounded-full bg-muted" />
    </View>
  );
}
