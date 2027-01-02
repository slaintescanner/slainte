import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Linking, Pressable, Text, View } from "react-native";

import { ProductThumb } from "@/components/ProductRow";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { amountText, comingDays, listRequest, planLine } from "@/lib/agent-cards";
import { addTraining, type GetAssistantChatOutput } from "@/lib/api.gen";
import { keepRecipe, type RecipeDetails, recipeKey, useRecipeBook } from "@/lib/recipe-book";
import { useToast } from "@/components/ui/Toast";
import { bandColor, bandLabel } from "@/lib/bands";
import { success } from "@/lib/haptics";
import { SHOPS } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";
import { tidyName } from "@/lib/tidy-name";
import { cn } from "@/lib/utils";

type Block = NonNullable<GetAssistantChatOutput["messages"][number]["blocks"]>[number];
type Recipe = Extract<Block, { type: "recipe" }>;
type Workout = Extract<Block, { type: "workout" }>;
type Products = Extract<Block, { type: "products" }>;

/** Sends a follow-up to the agent in the person's own name, such as "swap that exercise". */
type Ask = (text: string) => void;

const CARD = "mt-stack gap-item rounded-[20px] border border-border bg-card p-inset";
const TITLE = "text-[20px] font-extrabold text-primary dark:text-foreground";

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center rounded-[14px] bg-secondary py-[10px]">
      <Text className="text-[17px] font-extrabold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-[12px] text-muted-foreground">{label}</Text>
    </View>
  );
}

function Stepper({ value, onChange }: { value: number; onChange: (next: number) => void }) {
  const c = useThemeColors();
  const step = (by: number, label: string, sf: "minus" | "plus", android: string) => {
    const off = by < 0 ? value <= 1 : value >= 12;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: off }}
        disabled={off}
        onPress={() => onChange(value + by)}
        className={cn("h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary active:opacity-70", off ? "opacity-40" : "")}
      >
        <SymbolView {...symbolProps(sf, { android: android as never })} tintColor={c.primary} size={16} />
      </Pressable>
    );
  };
  return (
    <View className="flex-row items-center gap-stack">
      {step(-1, "Fewer servings", "minus", "remove")}
      <Text accessibilityLabel={`${value} ${value === 1 ? "serving" : "servings"}`} className="min-w-[84px] text-center text-[15px] font-bold text-foreground">
        {`${value} ${value === 1 ? "serving" : "servings"}`}
      </Text>
      {step(1, "More servings", "plus", "add")}
    </View>
  );
}

/** Under a recipe: keeps it in the recipe book, then becomes the way into the book. */
function KeepRecipe({ recipe }: { recipe: RecipeDetails }) {
  const toast = useToast();
  const { membership } = useAccount();
  const { recipes, loaded, refresh } = useRecipeBook();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!loaded) refresh();
  }, [loaded, refresh]);
  const key = recipeKey(recipe.title);
  const kept = recipes.some((r) => recipeKey(r.title) === key);
  if (kept) {
    return (
      <Button testID="recipe-kept" variant="tinted" className="min-h-[48px] rounded-full" onPress={() => (membership?.recipeLibrary ? router.push({ pathname: "/plus/recipe-search", params: { preset: "saved" } }) : router.push("/plus/recipes"))}>
        In your recipe book. Open it
      </Button>
    );
  }
  return (
    <Button
      testID="recipe-keep"
      variant="tinted"
      className="min-h-[48px] rounded-full"
      accessibilityState={{ busy }}
      disabled={busy}
      onPress={() => {
        setBusy(true);
        keepRecipe(recipe)
          .then(() => {
            success();
            toast.show({ message: "Added to your recipe book", symbol: "book" });
          })
          .catch(() => toast.show({ message: "That recipe could not be added. Try again." }))
          .finally(() => setBusy(false));
      }}
    >
      {busy ? "Adding" : "Add to recipe book"}
    </Button>
  );
}

/** Sends what is still needed to the list of a shop the person picks. */
function ToList({ count, all, busy, onShop }: { count: number; all: boolean; busy: boolean; onShop: (shop: string) => void }) {
  const [picking, setPicking] = useState(false);
  if (!picking) {
    return (
      <Button testID="recipe-to-list" className="min-h-[48px] rounded-full" accessibilityState={{ disabled: count === 0 || busy, busy }} disabled={count === 0 || busy} onPress={() => setPicking(true)}>
        {all ? "Add ingredients to my list" : `Add the ${count} I need to my list`}
      </Button>
    );
  }
  return (
    <View testID="recipe-shops" className="gap-item">
      <View className="flex-row items-center">
        <Text accessibilityRole="header" className="flex-1 text-[15px] font-bold text-foreground">
          Which shop?
        </Text>
        <Pressable accessibilityRole="button" onPress={() => setPicking(false)} className="min-h-[44px] justify-center px-stack active:opacity-60">
          <Text className="text-[15px] font-bold text-primary">Cancel</Text>
        </Pressable>
      </View>
      <View className="flex-row flex-wrap gap-stack">
        {SHOPS.map((s) => (
          <Pressable
            key={s.id}
            testID={`recipe-shop-${s.id}`}
            accessibilityRole="button"
            accessibilityLabel={`Add to my ${s.name} list`}
            onPress={() => {
              setPicking(false);
              onShop(s.name);
            }}
            className="min-h-[44px] justify-center rounded-full border-2 border-border bg-card px-[14px] active:bg-secondary"
          >
            <Text className="text-[15px] font-semibold text-primary dark:text-foreground">{s.name}</Text>
          </Pressable>
        ))}
      </View>
      <Text className="text-[13px] text-muted-foreground">Your Agent makes the list, which uses one of today’s messages.</Text>
    </View>
  );
}

/**
 * A recipe: servings that rescale the amounts, ingredients to tick off, the steps, and the figures per serving.
 * In the chat it can be kept in the recipe book and sent to a shopping list; the book shows it with `saved`.
 * `own` is a recipe of Sláinte's, whose page says where it comes from itself.
 */
export function RecipeCard({ recipe, onAsk, saved = false, own = false, busy = false }: { recipe: RecipeDetails; onAsk?: Ask | undefined; saved?: boolean; own?: boolean; busy?: boolean }) {
  const c = useThemeColors();
  const [servings, setServings] = useState(recipe.servings);
  const [have, setHave] = useState<Set<number>>(new Set());
  const [open, setOpen] = useState(false);
  const m = recipe.perServing;
  const needed = recipe.ingredients.filter((_, i) => !have.has(i));
  return (
    <View className={saved ? "gap-item" : CARD}>
      {saved ? null : (
        <View className="gap-inline">
          <Text accessibilityRole="header" className={TITLE}>
            {recipe.title}
          </Text>
          <Text className="text-[15px] text-muted-foreground">{`${recipe.minutes} minutes`}</Text>
        </View>
      )}
      <Stepper value={servings} onChange={setServings} />
      <View className="gap-inline">
        <View className="flex-row gap-stack">
          <Figure value={String(m.kcal)} label="kcal" />
          <Figure value={`${m.protein} g`} label="protein" />
          <Figure value={`${m.carbs} g`} label="carbs" />
          <Figure value={`${m.fat} g`} label="fat" />
        </View>
        <Text className="text-[13px] text-muted-foreground">Per serving, estimated from the ingredients.</Text>
      </View>

      <View>
        <Text className="pb-inline text-[15px] font-bold text-foreground">Ingredients</Text>
        {recipe.ingredients.map((ing, i) => {
          const ticked = have.has(i);
          const amount = amountText(ing.quantity, ing.unit, recipe.servings, servings);
          const label = [amount, ing.name].filter(Boolean).join(" ");
          return (
            <Pressable
              key={ing.name + i}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ticked }}
              accessibilityLabel={label}
              onPress={() =>
                setHave((prev) => {
                  const next = new Set(prev);
                  if (next.has(i)) next.delete(i);
                  else next.add(i);
                  return next;
                })
              }
              className="min-h-[44px] flex-row items-center gap-item border-border active:opacity-70"
              style={{ borderTopWidth: hairline }}
            >
              <SymbolView {...symbolProps(ticked ? "checkmark.circle" : "circle", { android: (ticked ? "check_circle" : "radio_button_unchecked") as never })} tintColor={ticked ? c.primary : c.mutedForeground} size={22} />
              <Text className={cn("flex-1 text-[16px] text-foreground", ticked ? "line-through opacity-60" : "")}>{label}</Text>
            </Pressable>
          );
        })}
        <Text className="pt-inline text-[13px] text-muted-foreground">Tick what you already have.</Text>
      </View>

      <Button variant="tinted" className="rounded-full" onPress={() => setOpen((v) => !v)}>
        {open ? "Hide the steps" : `Show the ${recipe.steps.length} steps`}
      </Button>
      {open
        ? recipe.steps.map((step, i) => (
            <View key={i} className="flex-row gap-item">
              <Text className="w-[22px] text-[16px] font-extrabold text-primary" style={{ fontVariant: ["tabular-nums"] }}>
                {i + 1}
              </Text>
              <Text className="flex-1 text-[16px] text-foreground" style={{ lineHeight: 22 }}>
                {step}
              </Text>
            </View>
          ))
        : null}

      {recipe.source && !own ? (
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(recipe.source?.url ?? "")} className="min-h-[44px] justify-center active:opacity-60">
          <Text className="text-[14px] text-primary">{`Recipe from ${recipe.source.name}`}</Text>
        </Pressable>
      ) : null}

      {onAsk ? (
        <ToList count={needed.length} all={needed.length === recipe.ingredients.length} busy={busy} onShop={(shop) => onAsk(listRequest(recipe.title, shop, needed, recipe.servings, servings))} />
      ) : null}
      {saved ? null : <KeepRecipe recipe={recipe} />}
    </View>
  );
}

/** A workout to review: open an exercise for its cue, swap or remove it, then approve, pick a day and save. */
function WorkoutCard({ workout, onAsk }: { workout: Workout; onAsk: Ask }) {
  const c = useThemeColors();
  const plan = workout.plan;
  const [exercises, setExercises] = useState(plan.exercises);
  const [open, setOpen] = useState<number | null>(null);
  const [stage, setStage] = useState<"review" | "day" | "saving" | "saved" | "failed">("review");
  const days = comingDays(new Date());
  const [day, setDay] = useState(days[0]?.key ?? "");
  const chosen = days.find((d) => d.key === day)?.label ?? "";

  const save = () => {
    setStage("saving");
    addTraining({ day, workout: "agent", plan: { ...plan, exercises: exercises as never } })
      .then(() => {
        success();
        setStage("saved");
      })
      .catch(() => setStage("failed"));
  };

  return (
    <View className={CARD}>
      <View className="gap-inline">
        <Text accessibilityRole="header" className={TITLE}>
          {plan.name}
        </Text>
        <Text className="text-[15px] text-muted-foreground">{planLine(plan, exercises.length)}</Text>
        {plan.warmup ? <Text className="text-[15px] text-foreground">{`Warm up: ${plan.warmup}`}</Text> : null}
      </View>

      <View>
        {exercises.map((ex, i) => {
          const shown = open === i;
          return (
            <View key={ex.name + i} className="border-border" style={{ borderTopWidth: hairline }}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: shown }}
                accessibilityLabel={`${ex.name}, ${ex.sets} sets of ${ex.reps}`}
                onPress={() => setOpen(shown ? null : i)}
                className="min-h-[52px] flex-row items-center gap-item py-[8px] active:opacity-70"
              >
                <Text className="w-[22px] text-[15px] font-bold text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {i + 1}
                </Text>
                <View className="flex-1 gap-inline">
                  <Text className="text-[16px] font-semibold text-foreground">{ex.name}</Text>
                  <Text className="text-[14px] text-muted-foreground">{`${ex.sets} x ${ex.reps}${ex.rest ? `, rest ${ex.rest}` : ""}`}</Text>
                </View>
                <SymbolView {...symbolProps(shown ? "chevron.up" : "chevron.down", { android: (shown ? "expand_less" : "expand_more") as never })} tintColor={c.mutedForeground} size={14} />
              </Pressable>
              {shown ? (
                <View className="gap-stack pb-item pl-[34px]">
                  {ex.cue ? <Text className="text-[15px] text-foreground">{ex.cue}</Text> : null}
                  {stage === "review" || stage === "day" || stage === "failed" ? (
                    <View className="flex-row gap-stack">
                      <Button variant="tinted" className="flex-1 rounded-full" onPress={() => onAsk(`Swap ${ex.name} in ${plan.name} for something else and show me the whole workout again.`)}>
                        Swap
                      </Button>
                      <Button
                        variant="tinted"
                        className="flex-1 rounded-full"
                        accessibilityState={{ disabled: exercises.length <= 1 }}
                        disabled={exercises.length <= 1}
                        onPress={() => {
                          setOpen(null);
                          setExercises((list) => list.filter((_, at) => at !== i));
                        }}
                      >
                        Remove
                      </Button>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>

      {stage === "review" ? (
        <Button className="rounded-full" onPress={() => setStage("day")}>
          Approve workout
        </Button>
      ) : null}

      {stage === "day" || stage === "saving" || stage === "failed" ? (
        <View className="gap-item">
          <Text className="text-[15px] font-bold text-foreground">Which day?</Text>
          <View className="flex-row flex-wrap gap-stack">
            {days.map((d) => {
              const on = d.key === day;
              return (
                <Pressable
                  key={d.key}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  onPress={() => setDay(d.key)}
                  className={cn("min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-[14px] active:opacity-70", on ? "bg-primary" : "bg-secondary")}
                >
                  <Text className={cn("text-[15px] font-semibold", on ? "text-primary-foreground" : "text-foreground")}>{d.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {stage === "failed" ? <Text className="text-[15px] text-foreground">That did not save. Check your connection and try again.</Text> : null}
          <Button className="rounded-full" accessibilityState={{ disabled: stage === "saving" }} disabled={stage === "saving"} onPress={save}>
            {stage === "saving" ? "Saving" : stage === "failed" ? "Try again" : "Save to calendar"}
          </Button>
        </View>
      ) : null}

      {stage === "saved" ? (
        <View className="gap-item">
          <View className="flex-row items-center gap-stack">
            <SymbolView {...symbolProps("checkmark.circle", { android: "check_circle" })} tintColor={c.primary} size={20} />
            <Text className="flex-1 text-[16px] font-semibold text-foreground">{`Saved to your calendar for ${chosen.toLowerCase() === "today" || chosen.toLowerCase() === "tomorrow" ? chosen.toLowerCase() : chosen}.`}</Text>
          </View>
          <Button variant="tinted" className="rounded-full" onPress={() => router.push("/plus/calendar")}>
            Open calendar
          </Button>
        </View>
      ) : null}
    </View>
  );
}

/** Products the reply talked about: the pack, its score and the label figures behind the answer. Each opens its product page. */
function ProductsCard({ products }: { products: Products }) {
  return (
    <View className="mt-stack overflow-hidden rounded-[20px] border border-border bg-card">
      {products.items.map((p, i) => (
        <Pressable
          key={p.barcode}
          accessibilityRole="button"
          accessibilityLabel={`${p.name}${p.brand ? `, ${p.brand}` : ""}${p.score === null ? "" : `, score ${p.score}, ${bandLabel(p.band)}`}. Opens the product.`}
          onPress={() => router.push({ pathname: "/product/[barcode]", params: { barcode: p.barcode } })}
          className="flex-row items-center gap-item border-border p-inset active:bg-secondary"
          style={{ borderTopWidth: i === 0 ? 0 : hairline }}
        >
          <ProductThumb uri={p.imageUrl} size={52} />
          <View className="flex-1 gap-inline">
            <Text className="text-[16px] font-bold text-foreground" numberOfLines={2}>
              {tidyName(p.name)}
            </Text>
            {p.brand ? <Text className="text-[14px] text-muted-foreground">{tidyName(p.brand)}</Text> : null}
            {p.facts.length ? <Text className="text-[13px] text-muted-foreground">{`Per 100 g: ${p.facts.join(", ")}`}</Text> : null}
          </View>
          {p.score !== null ? (
            <View className="items-end">
              <Text style={{ fontSize: 26, lineHeight: 30, fontWeight: "800", color: bandColor(p.band), fontVariant: ["tabular-nums"] }}>{p.score}</Text>
              <Text className="text-[12px] font-bold" style={{ color: bandColor(p.band) }}>
                {bandLabel(p.band)}
              </Text>
            </View>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

/** The recipe on a card, without the card's own type, as the recipe book keeps it. */
function recipeOf({ type: _type, ...recipe }: Recipe): RecipeDetails {
  return recipe;
}

/** The cards under an agent reply. A card type this build does not know is left out. */
export function AgentCards({ blocks, onAsk }: { blocks: Block[]; onAsk: Ask }) {
  return (
    <>
      {blocks.map((block, i) =>
        block.type === "recipe" ? (
          <RecipeCard key={i} recipe={recipeOf(block)} onAsk={onAsk} />
        ) : block.type === "workout" ? (
          <WorkoutCard key={i} workout={block} onAsk={onAsk} />
        ) : block.type === "products" ? (
          <ProductsCard key={i} products={block} />
        ) : null,
      )}
    </>
  );
}
