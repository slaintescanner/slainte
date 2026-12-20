import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { ScoreRing } from "@/components/ScoreRing";
import { SwapRow } from "@/components/SwapCard";
import { Button } from "@/components/ui/Button";
import { shopResult } from "@/lib/shop-result";

// The sheet behind the floating bubble. For a scored page it shows the score, where it came from,
// and the best alternative. For a page with no label to read it says so and offers the scanner;
// it never shows a score it does not have.
export default function ShopCheck() {
  const { shop } = useLocalSearchParams<{ shop?: string }>();
  const [result] = useState(shopResult);

  if (result) {
    const { barcode, swap } = result;
    return (
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
        <View className="items-center gap-item p-margin">
          <ScoreRing score={result.score} band={result.band} size={120} />
          <View className="items-center gap-inline">
            <Text
              accessibilityRole="header"
              className="text-center text-[20px] font-extrabold text-foreground"
              style={{ lineHeight: 25 }}
            >
              {result.name}
            </Text>
            {result.brand ? (
              <Text className="text-center text-[15px] text-muted-foreground">{result.brand}</Text>
            ) : null}
          </View>
          {result.summary ?? result.headline ? (
            <Text className="text-center text-[16px] text-foreground" style={{ lineHeight: 22 }}>
              {result.summary ?? result.headline}
            </Text>
          ) : null}
          {result.fromPage ? (
            <Text className="text-center text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              Scored from the ingredients and nutrition listed on this page
              {shop ? ` of the ${shop} website` : ""}. Scan the pack to confirm it.
            </Text>
          ) : null}

          <View className="w-full gap-stack">
            <Text
              accessibilityRole="header"
              className="text-[13px] font-extrabold uppercase text-muted-foreground"
              style={{ letterSpacing: 1 }}
            >
              Better alternative
            </Text>
            {swap ? (
              <View className="gap-inline">
                <SwapRow swap={swap} />
                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  Sláinte can’t tell yet whether {shop ?? "this shop"} stocks it.
                </Text>
              </View>
            ) : (
              <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
                Sláinte has no higher-scoring product of the same type yet.
              </Text>
            )}
          </View>

          <View className="w-full gap-item">
            {barcode ? (
              <Button
                className="rounded-full"
                onPress={() =>
                  router.replace({ pathname: "/product/[barcode]", params: { barcode } })
                }
              >
                See the full breakdown
              </Button>
            ) : null}
            {barcode && swap ? (
              <Button
                variant="tinted"
                className="rounded-full"
                onPress={() =>
                  router.replace({ pathname: "/alternatives/[barcode]", params: { barcode } })
                }
              >
                More alternatives
              </Button>
            ) : null}
            <Button variant="ghost" className="rounded-full" onPress={() => router.back()}>
              Keep shopping
            </Button>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
      <View className="gap-item p-margin">
        <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
          Sláinte couldn’t score this page{shop ? ` on the ${shop} website` : ""}. It scores a
          product page from the ingredients and nutrition the shop lists, and this page doesn’t
          list them.
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          Open another product, or scan the barcode or search for this one.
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
