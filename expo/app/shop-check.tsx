import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";

import { ScoreRing } from "@/components/ScoreRing";
import { SwapRow } from "@/components/SwapCard";
import { Button } from "@/components/ui/Button";
import { ProductRow } from "@/components/ProductRow";
import { ShopScreenshots } from "@/components/ShopScreenshots";
import { requestShopVisit, searchTerm, setShopResult, sheetTitle, shopMiss, shopResult } from "@/lib/shop-result";

// The sheet behind the floating bubble. For a scored page it shows the score, why it scored that,
// and the best alternative when there is one. For a page Sláinte could not score it names the product, lists the
// catalogue products named most like it and offers to read screenshots of the page, a search for
// it and the scanner; it never shows a score it does not have.
export default function ShopCheck() {
  const { shop, shopId, url } = useLocalSearchParams<{ shop?: string; shopId?: string; url?: string }>();
  const [result, setResult] = useState(shopResult);
  const [fromScreenshots, setFromScreenshots] = useState(false);
  const [miss] = useState(shopMiss);

  if (result) {
    const { barcode, swap, swapUrl } = result;
    const here = shop ?? "this shop";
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
          {fromScreenshots ? (
            <Text className="text-center text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              Scored from your screenshots.
            </Text>
          ) : null}
          {result.byName ? (
            <Text className="text-center text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
              Matched by name. Scan the pack to confirm it.
            </Text>
          ) : null}

          {swap ? (
            <View className="w-full gap-stack">
              <Text
                accessibilityRole="header"
                className="text-[13px] font-extrabold uppercase text-muted-foreground"
                style={{ letterSpacing: 1 }}
              >
                Better alternative
              </Text>
              <View className="gap-stack">
                <SwapRow swap={swap} />
                <Text className="text-[13px] text-muted-foreground" style={{ lineHeight: 18 }}>
                  {result.swapInShop
                    ? `Sold in ${here}.`
                    : `Sláinte hasn’t seen this one on the ${here} website yet. Search the shop to check it’s on the shelf.`}
                </Text>
                {swapUrl ? (
                  <Button
                    variant="tinted"
                    className="rounded-full"
                    onPress={() => {
                      requestShopVisit(swapUrl);
                      router.back();
                    }}
                  >
                    {`Find it in ${here}`}
                  </Button>
                ) : null}
              </View>
            </View>
          ) : null}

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
                  router.replace({
                    pathname: "/alternatives/[barcode]",
                    params: { barcode, ...(shopId && shop ? { shop: shopId, shopName: shop } : {}) },
                  })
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

  const term = miss ? searchTerm(miss.name) : "";
  return (
    <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
      <View className="gap-item p-margin">
        {term ? (
          <Text
            accessibilityRole="header"
            className="text-[20px] font-extrabold text-foreground"
            style={{ lineHeight: 25 }}
          >
            {sheetTitle(miss?.name ?? term)}
          </Text>
        ) : null}
        <Text className="text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
          {term ? "No score for this one yet." : "No score for this page yet."}
        </Text>
      </View>
      {miss && miss.near.length > 0 ? (
        <View className="pb-item">
          <Text
            accessibilityRole="header"
            className="px-margin pb-inline text-[13px] font-extrabold uppercase text-muted-foreground"
            style={{ letterSpacing: 1 }}
          >
            Closest in Sláinte
          </Text>
          {miss.near.map((p) => (
            <ProductRow key={p.barcode} product={p} />
          ))}
        </View>
      ) : null}
      <View className="gap-item px-margin pb-margin">
        {url ? (
          <ShopScreenshots
            url={url}
            name={miss?.name ?? ""}
            onScored={(r) => {
              if (r.score === null || !r.name) return;
              const next = {
                barcode: null,
                fromPage: true,
                byName: false,
                fromImages: true,
                score: r.score,
                band: r.band,
                name: r.name,
                brand: r.brand,
                imageUrl: null,
                headline: r.headline,
                summary: r.summary,
                swap: r.swap,
                swapInShop: r.swapInShop === true,
                swapUrl: r.swapUrl,
              };
              // The bubble on the shop page behind this sheet picks the score up when it comes back.
              setShopResult(next);
              setFromScreenshots(true);
              setResult(next);
            }}
          />
        ) : null}
        <Button
          variant={url ? "tinted" : "default"}
          className="rounded-full"
          onPress={() => router.dismissTo(term ? { pathname: "/search", params: { q: term } } : "/search")}
        >
          {term ? "Search Sláinte" : "Search by name"}
        </Button>
        <Button variant="tinted" className="rounded-full" onPress={() => router.dismissTo("/scan")}>
          Scan the barcode
        </Button>
        <Button variant="ghost" className="rounded-full" onPress={() => router.back()}>
          Keep shopping
        </Button>
      </View>
    </ScrollView>
  );
}
