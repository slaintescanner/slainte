import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { ScoreRing } from "@/components/ScoreRing";
import { Button } from "@/components/ui/Button";
import { getProduct, type GetProductOutput } from "@/lib/api.gen";

type Product = NonNullable<GetProductOutput["product"]>;

// The sheet behind the floating bubble. With a matched product it shows that product's real score
// and leads to its breakdown and better alternatives. With no match it says so and offers the
// scanner; it never shows a score it does not have.
export default function ShopCheck() {
  const { shop, barcode } = useLocalSearchParams<{ shop?: string; barcode?: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">(barcode ? "loading" : "ready");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!barcode) return;
    let stale = false;
    setState("loading");
    getProduct({ barcode })
      .then((r) => {
        if (stale) return;
        setProduct(r.product);
        setState(r.product ? "ready" : "failed");
      })
      .catch(() => {
        if (!stale) setState("failed");
      });
    return () => {
      stale = true;
    };
  }, [barcode, attempt]);

  if (barcode && state === "loading") {
    return (
      <View className="items-center gap-item bg-background p-margin">
        <View className="h-[120px] w-[120px] rounded-full bg-muted" />
        <View className="h-[20px] w-[200px] rounded-full bg-muted" />
        <View className="h-[16px] w-[260px] rounded-full bg-muted" />
      </View>
    );
  }

  if (barcode && state === "failed") {
    return (
      <View className="gap-item bg-background p-margin">
        <Text className="text-[17px] text-foreground" style={{ lineHeight: 23 }}>
          The score for this product didn’t load.
        </Text>
        <Button className="rounded-full" onPress={() => setAttempt((n) => n + 1)}>
          Try again
        </Button>
        <Button variant="ghost" className="rounded-full" onPress={() => router.back()}>
          Keep shopping
        </Button>
      </View>
    );
  }

  if (barcode && product) {
    return (
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
        <View className="items-center gap-item p-margin">
          <ScoreRing score={product.score} band={product.band} size={120} />
          <View className="items-center gap-inline">
            <Text
              accessibilityRole="header"
              className="text-center text-[20px] font-extrabold text-foreground"
              style={{ lineHeight: 25 }}
            >
              {product.name}
            </Text>
            {product.brand ? (
              <Text className="text-center text-[15px] text-muted-foreground">{product.brand}</Text>
            ) : null}
          </View>
          {product.summary ? (
            <Text className="text-center text-[16px] text-foreground" style={{ lineHeight: 22 }}>
              {product.summary}
            </Text>
          ) : null}
          <View className="w-full gap-item">
            <Button
              className="rounded-full"
              onPress={() =>
                router.replace({ pathname: "/product/[barcode]", params: { barcode } })
              }
            >
              See the full breakdown
            </Button>
            <Button
              variant="tinted"
              className="rounded-full"
              onPress={() =>
                router.replace({ pathname: "/alternatives/[barcode]", params: { barcode } })
              }
            >
              Better alternatives
            </Button>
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
          Sláinte hasn’t matched this page{shop ? ` on the ${shop} website` : ""} to a product yet,
          so there is no score to show here.
        </Text>
        <Text className="text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
          Open a product page to check again, or scan the barcode or search for the product.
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
