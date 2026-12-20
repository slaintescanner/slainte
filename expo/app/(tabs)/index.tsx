import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";

import { ScanCard, ScanCardSkeleton } from "@/components/ScanCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { matchesScan, removeScan, type ScanItem, useMyScans } from "@/lib/my-scans";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { useThemeColors } from "@/lib/theme";

const RECENT = 5;

// The site's dashboard: the invitation to scan, then the recent scans.
export default function HomeScreen() {
  const pad = useTabInsets();
  const toast = useToast();
  const c = useThemeColors();
  const { scans, loaded, failed, refresh } = useMyScans();
  const [query, setQuery] = useState("");
  const term = query.trim();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Searching covers the whole history, not just the five shown by default.
  const shown = useMemo(() => (term ? scans.filter((s) => matchesScan(s, term)) : scans.slice(0, RECENT)), [scans, term]);

  const remove = (scan: ScanItem) => {
    const undo = removeScan(scan);
    if (undo) toast.show({ message: "Removed from your scans", action: { label: "Undo", onPress: undo } });
  };

  const header = (
    <View>
      <View className="items-center gap-item px-margin pt-group">
        <Text accessibilityRole="header" className="text-center text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.6 }}>
          Know what's inside
        </Text>
        <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
          Point your phone at a barcode and{"\n"}Sláinte does the rest.
        </Text>
        <Button className="mt-stack min-h-[52px] rounded-full px-[32px]" onPress={() => router.navigate("/scan")}>
          Scan a product
        </Button>
      </View>

      <View className="mt-pause flex-row items-center justify-between px-margin">
        <Text accessibilityRole="header" className="flex-1 text-[22px] font-bold text-foreground">
          Recent scans
        </Text>
        {scans.length > RECENT ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all your scans"
            onPress={() => router.push("/history")}
            className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
          >
            <Text className="text-[15px] font-bold text-primary underline">View all</Text>
          </Pressable>
        ) : null}
      </View>
      {scans.length > 0 ? (
        <View className="px-margin pb-inset pt-stack">
          <Input
            className="rounded-full"
            value={query}
            onChangeText={setQuery}
            placeholder="Search your scans"
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
            accessibilityLabel="Search your scans"
          />
          {term && shown.length > 0 ? (
            <Text className="pt-item text-[15px] text-muted-foreground">
              {shown.length === 1 ? "1 match" : `${shown.length} matches`} in your scans
            </Text>
          ) : null}
        </View>
      ) : (
        <View className="h-item" />
      )}
    </View>
  );

  const empty = failed ? (
    <View className="items-center gap-item px-margin">
      <Text className="text-center text-[17px] text-foreground">Your scans could not be loaded.</Text>
      <Button variant="tinted" onPress={refresh}>
        Try again
      </Button>
    </View>
  ) : !loaded ? (
    <View>
      <ScanCardSkeleton />
      <ScanCardSkeleton />
      <ScanCardSkeleton />
    </View>
  ) : term ? (
    <Text className="px-margin text-center text-[17px] text-muted-foreground">No scans match “{term}”.</Text>
  ) : (
    <View className="mx-margin items-center gap-item rounded-card bg-card p-group">
      <Text className="text-center text-[17px] text-muted-foreground">No scans yet. Your first scan will show up here.</Text>

    </View>
  );

  // Quiet on purpose: the assistant is on its way, and this opens the same screen as the Agent tab.
  const assistant = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ask Sláinte. Open the assistant"
      onPress={() => router.navigate("/agent")}
      className="mx-margin mt-group flex-row items-center gap-item rounded-card bg-muted p-inset active:opacity-70"
    >
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-bold text-foreground">Ask Sláinte</Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 20 }}>
          Ask about a scan or plan your weekly shop.
        </Text>
        <Text className="pt-inline text-[15px] font-semibold text-primary">Open the assistant</Text>
      </View>
      <SymbolView {...symbolProps("chevron.right", { android: "chevron_right" })} tintColor={c.mutedForeground} size={16} />
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="bg-background"
        data={shown}
        keyExtractor={(s) => s.key}
        renderItem={({ item }) => <ScanCard scan={item} onRemove={remove} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={term ? undefined : assistant}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...readable, paddingTop: pad.top + 12, paddingBottom: pad.bottom + 32 }}
      />
    </KeyboardAvoidingView>
  );
}
