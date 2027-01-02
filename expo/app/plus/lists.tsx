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
function Shop({
  note,
  open,
  onToggle,
}: {
  note: ShopNote<ShoppingItem>;
  open: boolean;
  onToggle: () => void;
}) {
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
          <Text className="text-[15px] text-muted-foreground">
            {noteCount(note.left, note.items.length)}
          </Text>
        </View>
        <SymbolView
          {...symbolProps(open ? "chevron.up" : "chevron.down")}
          tintColor={c.mutedForeground}
          size={18}
        />
      </Pressable>
      {open ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open the ${note.name} list`}
          onPress={() =>
            router.push({ pathname: "/plus/list/[shop]", params: { shop: note.shop } })
          }
          className="min-h-[56px] flex-row items-center gap-item border-border px-margin py-inset active:opacity-70"
          style={{ borderTopWidth: hairline }}
        >
          <SymbolView
            {...symbolProps("list.bullet", { android: "list" })}
            tintColor={c.primary}
            size={22}
          />
          <Text
            numberOfLines={2}
            className="flex-1 text-[17px] text-foreground"
            style={{ lineHeight: 22 }}
          >
            {notePreview(note.items.map((i) => i.name))}
          </Text>
          <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** No list yet: points the person at their Agent, which is where every list starts. */
function FirstList() {
  const c = useThemeColors();
  return (
    <View
      testID="lists-first"
      className="mx-margin items-center gap-item rounded-[28px] bg-card p-margin"
    >
      <View className="h-[56px] w-[56px] items-center justify-center rounded-full bg-secondary">
        <SymbolView
          {...symbolProps("sparkles", { android: "auto_awesome" })}
          tintColor={c.primary}
          size={26}
        />
      </View>
      <Text
        accessibilityRole="header"
        className="text-center text-[22px] font-extrabold text-primary"
        style={{ lineHeight: 28 }}
      >
        Build your first list with your personal Agent
      </Text>
      <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
        Tell it your shop and what you need, such as a week of dinners for two. It sorts the list by
        aisle and keeps it here.
      </Text>
      <Button
        className="min-h-[48px] self-stretch rounded-full"
        onPress={() => router.push("/(tabs)/agent")}
      >
        Build my first list
      </Button>
    </View>
  );
}

/** Lists exist: a quiet row back to the Agent for the next one. */
function AnotherList() {
  const c = useThemeColors();
  return (
    <Pressable
      testID="lists-another"
      accessibilityRole="button"
      accessibilityLabel="Build another list with your personal Agent"
      onPress={() => {
        tick();
        router.push("/(tabs)/agent");
      }}
      className="mx-margin min-h-[64px] flex-row items-center gap-item rounded-[28px] border border-border px-margin py-inset active:opacity-70"
    >
      <SymbolView
        {...symbolProps("sparkles", { android: "auto_awesome" })}
        tintColor={c.primary}
        size={22}
      />
      <View className="flex-1">
        <Text className="text-[17px] font-bold text-foreground">Build another list</Text>
        <Text className="text-[15px] text-muted-foreground">Ask your personal Agent</Text>
      </View>
      <SymbolView {...symbolProps("chevron.right")} tintColor={c.mutedForeground} size={16} />
    </Pressable>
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
    <MemberScreen
      title="Shopping lists"
      lead="The lists the Agent has made for you. Press a shop to see its list."
      back="Account"
    >
      {() =>
        !loaded ? (
          failed ? (
            <MemberNote text="Your shopping lists could not be loaded." onRetry={refresh} />
          ) : (
            <MemberSkeleton />
          )
        ) : notes.length === 0 ? (
          <FirstList />
        ) : (
          <View>
            {notes.map((note) => (
              <Shop
                key={note.shop}
                note={note}
                open={isOpen(note.shop)}
                onToggle={() => setOpen((o) => ({ ...o, [note.shop]: !isOpen(note.shop) }))}
              />
            ))}
            <AnotherList />
          </View>
        )
      }
    </MemberScreen>
  );
}
