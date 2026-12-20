import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";

// The sheet behind the floating bubble. Sláinte does not match products on shop pages yet,
// so this says so and offers the scanner; it never shows a score, a breakdown or swaps it does not have.
export default function ShopCheck() {
  const { shop } = useLocalSearchParams<{ shop?: string }>();
  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
      <View className="gap-item p-margin">
        <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
          Sláinte can’t read products on {shop ? `the ${shop} website` : "shop websites"} yet, so
          there is no score to show here.
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          When it can, the score, what’s behind it and better swaps from the same shop will open
          here. Until then, scan the barcode or search for the product.
        </Text>
        <Button className="rounded-full" onPress={() => router.dismissTo("/scan")}>
          Scan a product
        </Button>
        <Button
          variant="tinted"
          className="rounded-full"
          onPress={() => router.dismissTo("/search")}
        >
          Search by name
        </Button>
        <Button variant="ghost" className="rounded-full" onPress={() => router.back()}>
          Keep shopping
        </Button>
      </View>
    </ScrollView>
  );
}
