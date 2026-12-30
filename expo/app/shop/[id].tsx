import { router, useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { ShopBrowser } from "@/components/ShopBrowser";
import { shopById } from "@/lib/shops";

export default function ShopScreen() {
  const { id, list } = useLocalSearchParams<{ id: string; list?: string }>();
  const shop = shopById(id);
  if (shop) return <ShopBrowser shop={shop} showList={list === "1"} />;
  return (
    <View className="flex-1 items-center justify-center gap-item bg-background px-margin">
      <Text className="text-center text-[17px] text-foreground">That shop isn’t in Sláinte.</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => (router.canGoBack() ? router.back() : router.replace("/shops"))}
        className="min-h-[44px] justify-center px-inset active:opacity-60"
      >
        <Text className="text-[17px] font-semibold text-primary">Back to My Shops</Text>
      </Pressable>
    </View>
  );
}
