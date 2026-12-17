import { router } from "expo-router";
import { FlatList, Pressable, Text, View } from "react-native";

import { ProductRow, RowSkeleton } from "@/components/ProductRow";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { removeScan, restoreScan, type SavedScan, useScans } from "@/lib/history";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tab-insets";

function when(iso: string): string {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days < 1) return "Today";
  if (days < 2) return "Yesterday";
  return d.toLocaleDateString("en-IE", { day: "numeric", month: "short" });
}

export default function HistoryScreen() {
  const pad = useTabInsets();
  const { scans, loaded } = useScans();
  const toast = useToast();

  const remove = (scan: SavedScan) => {
    const removed = removeScan(scan.barcode);
    if (removed) toast.show({ message: "Removed from your scans", action: { label: "Undo", onPress: () => restoreScan(removed) } });
  };

  return (
    <FlatList
      className="bg-background"
      data={scans}
      keyExtractor={(s) => s.barcode}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ ...readable, paddingTop: pad.top + 12, paddingBottom: pad.bottom + 32 }}
      ListHeaderComponent={
        <View className="px-margin pb-item">
          <Text accessibilityRole="header" className="text-[34px] font-extrabold text-foreground" style={{ lineHeight: 41, letterSpacing: -0.6 }}>
            Your scans
          </Text>
          <Text className="text-[15px] text-muted-foreground">Kept on this phone.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View className="flex-row items-center">
          <View className="flex-1">
            <ProductRow product={item} detail={[item.brand, when(item.at)].filter(Boolean).join(" · ")} />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${item.name}`}
            onPress={() => remove(item)}
            className="mr-stack min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary"
          >
            <Text className="text-[15px] text-muted-foreground">Remove</Text>
          </Pressable>
        </View>
      )}
      ListEmptyComponent={
        loaded ? (
          <View className="items-start gap-item px-margin pt-inset">
            <Text className="text-[17px] text-muted-foreground">Every product you check is kept here so you can find it again.</Text>
            <Button onPress={() => router.navigate("/")}>Scan a product</Button>
          </View>
        ) : (
          <View>
            <RowSkeleton />
            <RowSkeleton />
          </View>
        )
      }
    />
  );
}
