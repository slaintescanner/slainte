import { Redirect, router, Stack, useLocalSearchParams } from "expo-router";
import { type ReactNode, useEffect, useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RecipeCard } from "@/components/agent/Cards";
import { MemberNote } from "@/components/MemberScreen";
import { Heart, RecipeFacts, RecipePhoto } from "@/components/recipes/RecipeTile";
import { useRecipes } from "@/components/recipes/use-recipes";
import { Button } from "@/components/ui/Button";
import { useAccount } from "@/lib/account";
import { AiOff } from "@/components/AiOff";
import { consentFor, forgetConsent, switchedOff, useConsent } from "@/lib/ai-consent";
import { CONSENT_UNKNOWN } from "@/lib/ai-consent-rule";
import { ApiError, type GetAssistantChatOutput, sendAssistantMessage } from "@/lib/api.gen";
import { markChatChanged } from "@/lib/chat-news";
import { success } from "@/lib/haptics";
import { READABLE_WIDTH, readable } from "@/lib/layout";
import { recipeKey } from "@/lib/recipe-book";
import { allergenLine, DIETS, type RecipeEntry } from "@/lib/recipe-filter";
import { refreshShoppingList } from "@/lib/shopping-list";
import { useThemeColors } from "@/lib/theme";

type List = NonNullable<GetAssistantChatOutput["messages"][number]["list"]>;
type Asked = { stage: "sending" } | { stage: "done"; list: List } | { stage: "said"; text: string } | { stage: "failed"; text: string } | { stage: "off" };

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="mx-margin gap-stack rounded-[24px] border border-border bg-card p-inset">
      <Text accessibilityRole="header" className="text-[18px] font-extrabold text-primary dark:text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}

const BODY = "text-[16px] text-foreground";
const line = { lineHeight: 22 };

/** What is known about allergens, and plainly what is not. Never says a recipe is safe. */
function Allergens({ recipe }: { recipe: RecipeEntry }) {
  return (
    <Panel title="Allergens">
      {recipe.contains && recipe.check ? (
        <>
          <Text testID="recipe-contains" className={BODY} style={line}>
            {recipe.contains.length ? `Contains: ${allergenLine(recipe.contains)}.` : "None of the 14 main allergens is an ingredient on our record."}
          </Text>
          {recipe.check.length ? (
            <Text testID="recipe-check" className={BODY} style={line}>{`Some packs of these ingredients carry or warn of: ${allergenLine(recipe.check)}.`}</Text>
          ) : null}
        </>
      ) : (
        <Text testID="recipe-unchecked" className={BODY} style={line}>
          Not checked. This recipe came from your Agent, and its allergens and diet have not been worked out.
        </Text>
      )}
      <Text className="text-[14px] text-muted-foreground" style={{ lineHeight: 19 }}>
        Brands differ and recipes change, so read every pack. With an allergy, also keep boards, pans and hands clean between foods.
      </Text>
    </Panel>
  );
}

/** Where adding to a list has got to. The Agent makes the list, so its own words show when it did not. */
function ListAnswer({ asked }: { asked: Asked }) {
  if (asked.stage === "sending")
    return (
      <Text testID="recipe-list-sending" accessibilityLiveRegion="polite" className={BODY} style={line}>
        Your Agent is adding them. This can take half a minute.
      </Text>
    );
  if (asked.stage === "off") return <AiOff purpose="agent" />;
  if (asked.stage === "done")
    return (
      <View testID="recipe-list-done" className="gap-stack">
        <Text accessibilityLiveRegion="polite" className={`${BODY} font-semibold`} style={line}>{`Your ${asked.list.shopName} list is ready.`}</Text>
        <Button className="min-h-[48px] rounded-full" onPress={() => router.push({ pathname: "/plus/list/[shop]", params: { shop: asked.list.shop } })}>
          {`Open my ${asked.list.shopName} list`}
        </Button>
      </View>
    );
  return (
    <View testID="recipe-list-note" className="gap-stack">
      <Text accessibilityLiveRegion="polite" className={BODY} style={line}>
        {asked.text}
      </Text>
      {asked.stage === "said" ? (
        <Button variant="tinted" className="min-h-[48px] rounded-full" onPress={() => router.navigate("/(tabs)/agent")}>
          Open the chat
        </Button>
      ) : null}
    </View>
  );
}

// One recipe, from the library or kept from the Agent: cook it, scale it, keep it, or send what it needs to a shop's list.
export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const { width } = useWindowDimensions();
  const { membership } = useAccount();
  const { entries, figures, loading, libraryFailed, bookFailed, bookLoaded, retry } = useRecipes();
  const [held, setHeld] = useState<RecipeEntry | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const { userId } = useConsent("agent");

  const exact = entries.find((r) => r.id === id);
  // An Agent recipe taken out of the book stays on screen, so the heart can put it back. Put back, it has a new id.
  const again = held && !held.library ? entries.find((r) => !r.library && recipeKey(r.title) === recipeKey(held.title)) : undefined;
  const recipe = exact ?? again ?? (held ? { ...held, keptId: null } : undefined);
  useEffect(() => {
    if (exact) setHeld(exact);
  }, [exact]);

  if (membership && !(membership.isMember && membership.recipeLibrary)) return <Redirect href="/plus/recipes" />;

  const add = async (text: string) => {
    if (asked?.stage === "sending") return;
    // The Agent makes the list, so nothing is sent unless this person has turned Ask Sláinte on.
    try {
      if (!(await consentFor(userId, "agent"))) {
        setAsked({ stage: "off" });
        return;
      }
    } catch {
      setAsked({ stage: "failed", text: CONSENT_UNKNOWN });
      return;
    }
    setAsked({ stage: "sending" });
    try {
      const { reply } = await sendAssistantMessage({ text, cards: true });
      markChatChanged();
      if (reply.list) {
        refreshShoppingList();
        success();
        setAsked({ stage: "done", list: reply.list });
      } else setAsked({ stage: "said", text: reply.text });
    } catch (error) {
      if (switchedOff(error)) {
        // Off on the account after all: nothing was sent on.
        forgetConsent();
        setAsked({ stage: "off" });
        return;
      }
      setAsked({
        stage: "failed",
        text:
          error instanceof ApiError && error.status === 429
            ? "That’s your 30 messages for today, and making a list uses one. You can add these tomorrow."
            : "The list could not be made. Nothing was added. Try again.",
      });
    }
  };

  const wide = Math.min(width, READABLE_WIDTH) - 40;
  const diets = DIETS.filter((d) => recipe?.diets?.includes(d.id));
  const missing = !recipe && !loading && (bookLoaded || bookFailed);

  return (
    <>
      <Stack.Screen
        options={{ headerShown: true, title: "", headerBackTitle: "Recipes", headerShadowVisible: false, headerTintColor: c.primary, headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined }}
      />
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40, gap: 20 }}>
        {recipe ? (
          <>
            <View className="mx-margin gap-stack">
              <View className="items-center overflow-hidden rounded-[28px] bg-secondary">
                <RecipePhoto recipe={recipe} size={recipe.photo ? Math.min(wide, 340) : 160} radius={0} />
                <Heart recipe={recipe} className="absolute right-[10px] top-[10px]" />
              </View>
              {recipe.photo ? <Text className="text-[13px] text-muted-foreground">Picture made with AI. Yours may look a little different.</Text> : null}
            </View>
            <View className="gap-stack px-margin">
              <Text accessibilityRole="header" className="text-[28px] font-extrabold text-primary dark:text-foreground" style={{ lineHeight: 34, letterSpacing: -0.4 }}>
                {recipe.title}
              </Text>
              {recipe.description ? (
                <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
                  {recipe.description}
                </Text>
              ) : null}
              <RecipeFacts recipe={recipe} />
              {diets.length ? <Text testID="recipe-diets" className="text-[15px] font-semibold text-foreground">{diets.map((d) => d.label).join(", ")}</Text> : null}
            </View>
            <View className="mx-margin rounded-[24px] border border-border bg-card p-inset">
              <RecipeCard key={recipe.id} recipe={recipe} saved own={recipe.library} onAsk={(text) => void add(text)} busy={asked?.stage === "sending"} />
              {asked ? <View className="pt-item">{<ListAnswer asked={asked} />}</View> : null}
            </View>
            <Allergens recipe={recipe} />
            {recipe.notes.length ? (
              <Panel title="Good to know">
                {recipe.notes.map((n) => (
                  <Text key={n} className={BODY} style={line}>
                    {n}
                  </Text>
                ))}
              </Panel>
            ) : null}
            {recipe.library && figures ? (
              <Panel title="Where this comes from">
                <Text className={BODY} style={line}>
                  An original Sláinte recipe. Its figures are estimates, added up from the weight of each ingredient before cooking. Salt, pepper and spices are left out of the sums.
                </Text>
                <Pressable testID="recipe-figures" accessibilityRole="link" onPress={() => void Linking.openURL(figures.url)} className="min-h-[44px] justify-center active:opacity-60">
                  <Text className="text-[14px] text-primary" style={{ lineHeight: 19 }}>{`Ingredient figures: ${figures.name}, ${figures.licence}`}</Text>
                </Pressable>
              </Panel>
            ) : null}
          </>
        ) : missing ? (
          <MemberNote text={libraryFailed || bookFailed ? "This recipe could not be loaded." : "This recipe is no longer here."} onRetry={libraryFailed || bookFailed ? retry : undefined} />
        ) : (
          <View className="mx-margin gap-margin">
            <View className="h-[300px] rounded-[28px] bg-muted" />
            <View className="h-[24px] w-4/5 rounded-full bg-muted" />
            <View className="h-[200px] rounded-[24px] bg-muted" />
          </View>
        )}
      </ScrollView>
    </>
  );
}
