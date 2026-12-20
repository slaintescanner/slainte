import { Redirect, router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";

import { ScanCard, ScanCardSkeleton } from "@/components/ScanCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { matchesScan, removeScan, type ScanItem, useMyScans } from "@/lib/my-scans";
import { useTabInsets } from "@/lib/tab-insets";
import { useWelcomeGate } from "@/lib/welcome";

const RECENT = 6;

// A fresh install opens on the welcome once; everyone else lands on the dashboard.
export default function HomeScreen() {
  const gate = useWelcomeGate();
  if (gate === "pending") return <View className="flex-1 bg-background" />;
  if (gate === "welcome") return <Redirect href="/welcome" />;
  return <DashboardScreen />;
}

// The site's dashboard: the invitation to scan, then the recent scans.
function DashboardScreen() {
  const pad = useTabInsets();
  const toast = useToast();
  const { scans, loaded, failed, synced, refresh } = useMyScans();
  const [query, setQuery] = useState("");
  const term = query.trim();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Searching covers the whole history, not just the six shown by default.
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
          Point your phone at a barcode and Sláinte does the rest.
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
            accessibilityLabel="See all your scans"
            onPress={() => router.push("/history")}
            className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
          >
            <Text className="text-[15px] font-bold text-primary underline">See all</Text>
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
      {synced ? null : (
        <Button variant="tinted" onPress={() => router.navigate("/account")}>
          Sign in to see your account's scans
        </Button>
      )}
    </View>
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
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ ...readable, paddingTop: pad.top + 12, paddingBottom: pad.bottom + 32 }}
      />
    </KeyboardAvoidingView>
  );
}
