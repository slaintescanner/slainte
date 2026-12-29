import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import type { Band } from "@/lib/bands";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { ScoreBadge } from "./ScoreRing";

export interface RowProduct {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  band: Band | null;
}

export function ProductThumb({ uri, size = 56 }: { uri: string | null; size?: number }) {
  const c = useThemeColors();
  // A photo that will not load falls back to the mark, as the site does.
  const [broken, setBroken] = useState<string | null>(null);
  return (
    <View style={{ width: size, height: size, borderRadius: 14, overflow: "hidden", backgroundColor: c.muted, alignItems: "center", justifyContent: "center" }}>
      {uri && broken !== uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} contentFit="cover" transition={200} onError={() => setBroken(uri)} />
      ) : (
        <SymbolView {...symbolProps("barcode.viewfinder", { android: "barcode_scanner" })} tintColor={c.mutedForeground} size={size * 0.45} />
      )}
    </View>
  );
}

/** One product: its picture, name and score. The whole row opens the product. */
export function ProductRow({
  product,
  detail,
  onOpen,
}: {
  product: RowProduct;
  detail?: string | undefined;
  /** Replaces opening the product, for a row inside a sheet that must close first. */
  onOpen?: (() => void) | undefined;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}${product.brand ? `, ${product.brand}` : ""}${product.score === null ? "" : `, score ${product.score}`}`}
      onPress={onOpen ?? (() => router.push({ pathname: "/product/[barcode]", params: { barcode: product.barcode } }))}
      className="min-h-[72px] flex-row items-center gap-item px-margin py-stack active:bg-secondary"
    >
      <ProductThumb uri={product.imageUrl} />
      <View className="flex-1">
        <Text className="text-[17px] font-semibold text-foreground" numberOfLines={2}>
          {product.name}
        </Text>
        {detail ?? product.brand ? (
          <Text className="text-[15px] text-muted-foreground" numberOfLines={2}>
            {detail ?? product.brand}
          </Text>
        ) : null}
      </View>
      <ScoreBadge score={product.score} band={product.band} />
    </Pressable>
  );
}

export function RowSkeleton() {
  return (
    <View className="min-h-[72px] flex-row items-center gap-item px-margin py-stack">
      <View className="h-[56px] w-[56px] rounded-[14px] bg-muted" />
      <View className="flex-1 gap-stack">
        <View className="h-[14px] w-3/4 rounded-full bg-muted" />
        <View className="h-[12px] w-1/3 rounded-full bg-muted" />
      </View>
    </View>
  );
}
