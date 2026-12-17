import { router, Stack, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { FlatList, Platform, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScanCard, ScanCardSkeleton } from "@/components/ScanCard";
import { ScreenTitle } from "@/components/ScreenTitle";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { removeScan, type ScanItem, useMyScans } from "@/lib/my-scans";
import { useThemeColors } from "@/lib/theme";

// The site's "Your scans" page: every scan, newest first.
export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const toast = useToast();
  const { scans, loaded, failed, synced, refresh } = useMyScans();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const remove = (scan: ScanItem) => {
    const undo = removeScan(scan);
    if (undo) toast.show({ message: "Removed from your scans", action: { label: "Undo", onPress: undo } });
  };

  const count = scans.length === 1 ? "1 product scanned" : `${scans.length} products scanned`;

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "",
          headerBackTitle: "Back",
          headerShadowVisible: false,
          headerTintColor: c.primary,
          headerStyle: Platform.OS === "web" ? { backgroundColor: c.background } : undefined,
        }}
      />
      <FlatList
        className="bg-background"
        data={scans}
        keyExtractor={(s) => s.key}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ ...readable, paddingTop: 8, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={<ScreenTitle title="Your scans" lead={loaded ? (synced ? count : `${count}, kept on this phone`) : undefined} />}
        renderItem={({ item }) => <ScanCard scan={item} onRemove={remove} />}
        ListEmptyComponent={
          failed ? (
            <View className="items-center gap-item px-margin">
              <Text className="text-center text-[17px] text-foreground">Your scans could not be loaded.</Text>
              <Button variant="tinted" onPress={refresh}>
                Try again
              </Button>
            </View>
          ) : loaded ? (
            <View className="items-center gap-item px-margin">
              <Text className="text-center text-[17px] text-muted-foreground">No scans yet. Your first scan will show up here.</Text>
              <Button onPress={() => router.navigate("/scan")}>Scan a product</Button>
            </View>
          ) : (
            <View>
              <ScanCardSkeleton />
              <ScanCardSkeleton />
              <ScanCardSkeleton />
            </View>
          )
        }
      />
    </>
  );
}
