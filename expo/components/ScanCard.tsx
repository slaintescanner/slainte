import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, Text, View } from "react-native";

import { bandColor } from "@/lib/bands";
import { type ScanItem, scanDate } from "@/lib/my-scans";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { IrishBadge } from "./IrishBadge";
import { ProductThumb } from "./ProductRow";

/** One scan, laid out like the site's scan list: picture, name, one-liner, date, then the score and its dot. */
export function ScanCard({ scan, onRemove }: { scan: ScanItem; onRemove?: ((scan: ScanItem) => void) | undefined }) {
  const c = useThemeColors();
  const brand = scan.brand && !scan.name.toLowerCase().includes(scan.brand.toLowerCase()) ? scan.brand : null;
  return (
    <View className="mx-margin mb-item flex-row items-center rounded-card bg-card">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${scan.name}${brand ? `, ${brand}` : ""}${scan.score === null ? "" : `, score ${scan.score}`}`}
        onPress={() => router.push({ pathname: "/product/[barcode]", params: { barcode: scan.barcode } })}
        className="min-h-[88px] flex-1 flex-row items-center gap-item rounded-card p-inset active:bg-secondary"
      >
        <ProductThumb uri={scan.imageUrl} />
        <View className="flex-1 gap-inline">
          <Text className="text-[17px] font-bold text-foreground" numberOfLines={2}>
            {scan.name}
          </Text>
          {brand ? (
            <Text className="text-[15px] font-semibold text-muted-foreground" numberOfLines={1}>
              {brand}
            </Text>
          ) : null}
          {scan.irish ? <IrishBadge /> : null}
          {scan.oneLiner ? (
            <Text className="text-[15px] text-muted-foreground" numberOfLines={2}>
              {scan.oneLiner}
            </Text>
          ) : null}
          <Text className="text-[13px] font-bold uppercase text-muted-foreground" style={{ letterSpacing: 1.6 }}>
            {scanDate(scan.at)}
          </Text>
        </View>
        {scan.score === null ? null : (
          <View className="flex-row items-center gap-stack">
            <Text className="text-[17px] font-bold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {scan.score}
            </Text>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: bandColor(scan.band) }} />
          </View>
        )}
      </Pressable>
      {onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${scan.name} from your scans`}
          onPress={() => onRemove(scan)}
          className="mr-stack min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary"
        >
          <SymbolView {...symbolProps("trash", { android: "delete" })} tintColor={c.mutedForeground} size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ScanCardSkeleton() {
  return (
    <View className="mx-margin mb-item min-h-[88px] flex-row items-center gap-item rounded-card bg-card p-inset">
      <View className="h-[56px] w-[56px] rounded-[14px] bg-muted" />
      <View className="flex-1 gap-stack">
        <View className="h-[14px] w-3/4 rounded-full bg-muted" />
        <View className="h-[12px] w-1/2 rounded-full bg-muted" />
      </View>
    </View>
  );
}
