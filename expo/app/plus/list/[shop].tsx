import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { bandColor, bandInk } from "@/lib/bands";
import { tick } from "@/lib/haptics";
import { emptyShoppingList, markShoppingItem, type ShoppingItem, useShoppingList } from "@/lib/shopping-list";
import { noteAisles, noteCount, type ShopNote, shopNotes } from "@/lib/shopping-notes";
import { SHOPS } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

/** One line of the list: tap it to tick it off. */
function Line({ item, first }: { item: ShoppingItem; first: boolean }) {
  const c = useThemeColors();
  const done = item.status === "added";
  const detail = [item.brand, item.amount].filter(Boolean).join(" · ");
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={[item.name, item.brand, item.amount].filter(Boolean).join(", ")}
      onPress={() => {
        tick();
        markShoppingItem(item.id, done ? "pending" : "added");
      }}
      className="min-h-[56px] flex-row items-center gap-item border-border px-margin py-stack active:opacity-70"
      style={{ borderTopWidth: first ? 0 : hairline }}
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
        {detail ? (
          <Text numberOfLines={1} className="text-[13px] text-muted-foreground">
            {detail}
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
}

/** One saved list, laid out the way the shop is walked: a card per aisle, then what to do with it. */
function Note({ note }: { note: ShopNote<ShoppingItem> }) {
  const [asking, setAsking] = useState(false);
  const total = note.items.length;
  const got = total - note.left;
  return (
    <View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`${got} of ${total} ticked off`}
        accessibilityValue={{ min: 0, max: total, now: got }}
        className="mx-margin mb-group h-[6px] overflow-hidden rounded-full bg-muted"
      >
        <View className="h-[6px] rounded-full bg-primary" style={{ width: `${total === 0 ? 0 : Math.round((got / total) * 100)}%` }} />
      </View>
      {noteAisles(note.items).map((aisle) => (
        <View key={aisle.title ?? "list"} className="mx-margin mb-item overflow-hidden rounded-[28px] bg-card">
          {aisle.title ? (
            <View className="flex-row items-center border-border px-margin pb-stack pt-inset" style={{ borderBottomWidth: hairline }}>
              <Text accessibilityRole="header" className="flex-1 text-[15px] font-extrabold text-primary">
                {aisle.title}
              </Text>
              <Text className="text-[13px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {aisle.left === 0 ? "Done" : `${aisle.left} left`}
              </Text>
            </View>
          ) : null}
          {aisle.items.map((item, i) => (
            <Line key={item.id} item={item} first={i === 0} />
          ))}
        </View>
      ))}
      <View className="mx-margin mb-group mt-stack flex-row flex-wrap items-center gap-item">
        {asking ? (
          <>
            <Text className="flex-1 text-[15px] text-muted-foreground">Delete this list? It can’t be brought back.</Text>
            <Button variant="ghost" className="min-h-[44px] rounded-full" onPress={() => setAsking(false)}>
              Keep
            </Button>
            <Button
              variant="tinted"
              className="min-h-[44px] rounded-full"
              onPress={() => {
                emptyShoppingList(note.shop);
                router.back();
              }}
            >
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

/** One shop's saved list on its own page. */
export default function ShoppingListPage() {
  const { shop } = useLocalSearchParams<{ shop: string }>();
  const { items, loaded, failed, refresh } = useShoppingList();
  useFocusEffect(useCallback(() => refresh(), [refresh]));
  const note = shopNotes(items, SHOPS).find((n) => n.shop === shop);
  const name = note?.name ?? SHOPS.find((s) => s.id === shop)?.name ?? "Shopping list";

  return (
    <MemberScreen title={name} lead={note ? noteCount(note.left, note.items.length) : "Your saved list for this shop."} back="Lists">
      {() =>
        note ? (
          <Note note={note} />
        ) : !loaded ? (
          failed ? (
            <MemberNote text="Your shopping list could not be loaded." onRetry={refresh} />
          ) : (
            <MemberSkeleton />
          )
        ) : (
          <MemberNote text="There is no list saved for this shop." />
        )
      }
    </MemberScreen>
  );
}
