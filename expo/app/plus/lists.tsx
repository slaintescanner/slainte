import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { MemberNote, MemberScreen, MemberSkeleton } from "@/components/MemberScreen";
import { Button } from "@/components/ui/Button";
import { tick } from "@/lib/haptics";
import { type ShoppingItem, useShoppingList } from "@/lib/shopping-list";
import { noteCount, notePreview, type ShopNote, shopNotes } from "@/lib/shopping-notes";
import { SHOPS } from "@/lib/shops";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

/** One shop: press it to show its list, press the list to open it. */
function Shop({ note, open, onToggle }: { note: ShopNote<ShoppingItem>; open: boolean; onToggle: () => void }) {
  const c = useThemeColors();
  return (
    <View className="mx-margin mb-item overflow-hidden rounded-[28px] bg-card">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${note.name}, ${noteCount(note.left, note.items.length)}`}
        onPress={() => {
          tick();
          onToggle();
        }}
        className="min-h-[64px] flex-row items-center gap-item px-margin py-inset active:opacity-70"
      >
        <View className="flex-1">
          <Text className="text-[22px] font-extrabold text-primary">{note.name}</Text>
          <Text className="text-[15px] text-muted-foreground">{noteCount(note.left, note.items.length)}</Text>
        </View>
        <SymbolView {...symbolProps(open ? "chevron.up" : "chevron.down")} tintColor={c.mutedForeground} size={18} />
      </Pressable>
      {open ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open the ${note.name} list`}
          onPress={() => router.push({ pathname: "/plus/list/[shop]", params: { shop: note.shop } })}
          className="min-h-[56px] flex-row items-center gap-item border-border px-margin py-inset active:opacity-70"
          style={{ borderTopWidth: hairline }}
        >
          <SymbolView {...symbolProps("list.bullet", { android: "list" })} tintColor={c.primary} size={22} />
          <Text numberOfLines={2} className="flex-1 text-[17px] text-foreground" style={{ lineHeight: 22 }}>
            {notePreview(note.items.map((i) => i.name))}
          </Text>
          <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function ShoppingLists() {
  const { items, loaded, failed, refresh } = useShoppingList();
  useFocusEffect(useCallback(() => refresh(), [refresh]));
  const notes = shopNotes(items, SHOPS);
  // A single shop starts open, so its list is one tap away.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const isOpen = (shop: string) => open[shop] ?? notes.length === 1;

  return (
    <MemberScreen title="Shopping lists" lead="The lists the Agent has made for you. Press a shop to see its list." back="Account">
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
              <Shop key={note.shop} note={note} open={isOpen(note.shop)} onToggle={() => setOpen((o) => ({ ...o, [note.shop]: !isOpen(note.shop) }))} />
            ))}
          </View>
        )
      }
    </MemberScreen>
  );
}
