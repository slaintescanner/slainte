import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { bandColor, bandInk } from "@/lib/bands";
import { tick } from "@/lib/haptics";
import { emptyShoppingList, markShoppingItem, type ShoppingItem, useShoppingList } from "@/lib/shopping-list";
import { noteCount, type ShopNote, shopNotes } from "@/lib/shopping-notes";
import { SHOPS } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

/** One saved list, as a note: tap a line to tick it off. */
function Note({ note }: { note: ShopNote<ShoppingItem> }) {
  const c = useThemeColors();
  const [asking, setAsking] = useState(false);
  return (
    <View className="mx-margin mb-group overflow-hidden rounded-[28px] bg-card">
      <View className="px-margin pb-stack pt-margin">
        <Text accessibilityRole="header" className="text-[22px] font-extrabold text-primary">
          {note.name}
        </Text>
        <Text className="text-[15px] text-muted-foreground">{noteCount(note.left, note.items.length)}</Text>
      </View>
      {note.items.map((item) => {
        const done = item.status === "added";
        return (
          <Pressable
            key={item.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: done }}
            accessibilityLabel={item.brand ? `${item.name}, ${item.brand}` : item.name}
            onPress={() => {
              tick();
              markShoppingItem(item.id, done ? "pending" : "added");
            }}
            className="min-h-[56px] flex-row items-center gap-item border-border px-margin py-stack active:opacity-70"
            style={{ borderTopWidth: hairline }}
          >
            <SymbolView
              {...symbolProps(done ? "checkmark.circle.fill" : "circle", { android: done ? "check_circle" : "radio_button_unchecked" })}
              tintColor={done ? c.primary : c.mutedForeground}
              size={24}
            />
            <View className="flex-1" style={{ opacity: done ? 0.55 : 1 }}>
              <Text className="text-[17px] text-foreground" style={{ lineHeight: 22, textDecorationLine: done ? "line-through" : "none" }}>
                {item.name}
              </Text>
              {item.brand ? (
                <Text numberOfLines={1} className="text-[13px] text-muted-foreground">
                  {item.brand}
                </Text>
              ) : null}
            </View>
            {item.score !== null ? (
              <View className="min-w-[34px] items-center rounded-full px-[8px] py-[2px]" style={{ backgroundColor: bandColor(item.band), opacity: done ? 0.55 : 1 }}>
                <Text className="text-[13px] font-extrabold" style={{ color: bandInk(item.band), fontVariant: ["tabular-nums"] }}>
                  {item.score}
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
      <View className="flex-row flex-wrap items-center gap-item border-border p-margin" style={{ borderTopWidth: hairline }}>
        {asking ? (
          <>
            <Text className="flex-1 text-[15px] text-muted-foreground">Delete this list? It can’t be brought back.</Text>
            <Button variant="ghost" className="min-h-[44px] rounded-full" onPress={() => setAsking(false)}>
              Keep
            </Button>
            <Button variant="tinted" className="min-h-[44px] rounded-full" onPress={() => emptyShoppingList(note.shop)}>
              Delete
            </Button>
          </>
        ) : (
          <>
            {note.opens ? (
              <Button className="min-h-[44px] flex-1 rounded-full" onPress={() => router.push({ pathname: "/shop/[id]", params: { id: note.shop, list: "1" } })}>
                {`Shop it in ${note.name}`}
              </Button>
            ) : (
              <View className="flex-1" />
            )}
            <Button variant="ghost" className="min-h-[44px] rounded-full" onPress={() => setAsking(true)}>
              Delete list
            </Button>
          </>
        )}
      </View>
    </View>
  );
}

export default function ShoppingLists() {
  const { items, loaded, failed, refresh } = useShoppingList();
  useFocusEffect(useCallback(() => refresh(), [refresh]));
  const notes = shopNotes(items, SHOPS);

  return (
    <MemberScreen title="Shopping lists" lead="The lists the Agent has made for you, one for each shop." back="Account">
      {() =>
        !loaded ? (
          failed ? (
            <MemberNote text="Your shopping lists could not be loaded." onRetry={refresh} />
          ) : (
            <MemberSkeleton />
          )
        ) : notes.length === 0 ? (
          <View className="mx-margin items-center gap-item rounded-[28px] bg-card p-margin">
            <Text className="text-center text-[17px] text-muted-foreground">
              Lists the Agent makes for you are kept here. Ask it for a week’s shop to start one.
            </Text>
            <Button className="min-h-[44px] rounded-full" onPress={() => router.push("/(tabs)/agent")}>
              Ask the Agent
            </Button>
          </View>
        ) : (
          <View>
            {notes.map((note) => (
              <Note key={note.shop} note={note} />
            ))}
          </View>
        )
      }
    </MemberScreen>
  );
}
