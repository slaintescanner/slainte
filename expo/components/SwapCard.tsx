import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import type { GetSwapsOutput } from "@/lib/api.gen";
import { bandColor, bandLabel } from "@/lib/bands";
import { hairline } from "@/lib/theme";

import { IrishBadge } from "./IrishBadge";
import { ProductThumb } from "./ProductRow";

export type SwapItem = GetSwapsOutput["swaps"][number];

const appleMark = require("../assets/slainte-apple-mark.webp");

function open(barcode: string) {
  router.push({ pathname: "/product/[barcode]", params: { barcode } });
}

function Chips({ items, caution }: { items: string[]; caution?: boolean }) {
  if (items.length === 0) return null;
  return (
    <View className="flex-row flex-wrap justify-center gap-stack">
      {items.map((text) => (
        <View key={text} className={caution ? "rounded-full bg-[#fa8615]/15 px-[12px] py-[6px]" : "rounded-full bg-[#48bb54]/15 px-[12px] py-[6px]"}>
          <Text className={caution ? "text-[13px] font-bold text-[#a85300] dark:text-[#ffb46b]" : "text-[13px] font-bold text-[#1f7a2c] dark:text-[#8be093]"}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

/** The site's Better Swaps card: the pack, its name, the score at full size, why it is better, and "Sláinte pick". */
export function SwapCard({ swap, width }: { swap: SwapItem; width: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${swap.name}${swap.brand ? `, ${swap.brand}` : ""}, score ${swap.score ?? ""}, ${bandLabel(swap.band)}`}
      onPress={() => open(swap.barcode)}
      className="items-center gap-item rounded-[28px] border-2 border-[#79d32f] bg-background p-margin active:bg-secondary"
      style={{ width }}
    >
      <View className="rounded-[22px] border-border bg-card p-stack" style={{ borderWidth: hairline }}>
        <ProductThumb uri={swap.imageUrl} size={96} />
      </View>
      <View className="items-center gap-inline">
        <Text className="text-center text-[15px] font-bold uppercase text-primary" style={{ letterSpacing: 1.4 }} numberOfLines={2}>
          {swap.name}
        </Text>
        {swap.brand ? (
          <Text className="text-[13px] font-bold text-muted-foreground" numberOfLines={1}>
            {swap.brand}
          </Text>
        ) : null}
      </View>
      {swap.irish ? <IrishBadge /> : null}
      <View className="items-center">
        <Text style={{ fontSize: 60, lineHeight: 70, fontWeight: "800", color: bandColor(swap.band), fontVariant: ["tabular-nums"] }}>{swap.score}</Text>
        <Text className="text-[15px] font-bold text-muted-foreground">/ 100</Text>
        <Text className="mt-stack text-[15px] font-extrabold uppercase" style={{ color: bandColor(swap.band), letterSpacing: 1.8 }}>
          {bandLabel(swap.band)}
        </Text>
        <View className="mt-stack items-center">
          <GainPill gain={swap.gain} />
        </View>
      </View>
      <Chips items={swap.reasons.slice(0, 3)} />
      <Chips items={swap.cautions} caution />
      <View className="flex-row items-center gap-stack rounded-full bg-secondary px-inset py-[10px]">
        <Image source={appleMark} style={{ width: 20, height: 20 }} contentFit="contain" />
        <Text className="text-[15px] font-extrabold text-primary">Sláinte pick</Text>
      </View>
    </Pressable>
  );
}

/** How many points better, as the site's green pill. */
export function GainPill({ gain, than }: { gain: number; /** What it is better than, such as "this one". */ than?: string | undefined }) {
  if (!(gain > 0)) return null;
  const points = Math.round(gain);
  return (
    <View className="self-start rounded-full bg-[#48bb54]/15 px-[10px] py-[3px]">
      <Text className="text-[13px] font-extrabold text-[#1f7a2c] dark:text-[#8be093]" style={{ fontVariant: ["tabular-nums"] }}>
        {`${points} ${points === 1 ? "point" : "points"} higher${than ? ` than ${than}` : ""}`}
      </Text>
    </View>
  );
}

/** The compact swap row from the site's Sláinte+ swaps page. */
export function SwapRow({
  swap,
  onCard,
  onOpen,
  than,
}: {
  swap: SwapItem;
  /** Sits straight on the page, so it takes the card surface itself. */
  onCard?: boolean;
  /** Replaces opening the product, for a row inside a sheet that must close first. */
  onOpen?: (() => void) | undefined;
  /** What the row is an alternative to, such as "this one": the pill then says what its points are higher than. */
  than?: string | undefined;
}) {
  const points = Math.round(swap.gain);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${swap.name}, score ${swap.score ?? ""} out of 100, ${bandLabel(swap.band)}${points > 0 ? `, ${points} points higher${than ? ` than ${than}` : ""}` : ""}`}
      onPress={onOpen ?? (() => open(swap.barcode))}
      className={onCard ? "min-h-[72px] flex-row items-start gap-item rounded-card bg-card p-inset active:bg-secondary" : "min-h-[72px] flex-row items-start gap-item rounded-[18px] bg-background p-item active:bg-secondary"}
    >
      <ProductThumb uri={swap.imageUrl} size={64} />
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-bold text-primary" numberOfLines={2}>
          {swap.name}
        </Text>
        {swap.brand ? (
          <Text className="text-[13px] font-bold text-muted-foreground" numberOfLines={1}>
            {swap.brand}
          </Text>
        ) : null}
        {swap.irish ? <IrishBadge /> : null}
        <GainPill gain={swap.gain} than={than} />
        {/* The pill above already says how many points better. */}
        {swap.reasons.filter((r) => !/^Scores \d+ points higher$/.test(r)).map((r) => (
          <Text key={r} className="text-[13px] text-muted-foreground">
            {r}
          </Text>
        ))}
        {swap.cautions.map((r) => (
          <Text key={r} className="text-[13px] font-semibold text-[#a85300] dark:text-[#ffb46b]">
            {r}
          </Text>
        ))}
      </View>
      {/* The score says what it is: out of 100, with its band named, as on the score ring. */}
      <View className="items-end">
        <Text style={{ fontSize: 26, lineHeight: 30, fontWeight: "800", color: bandColor(swap.band), fontVariant: ["tabular-nums"] }}>{swap.score}</Text>
        <Text className="text-[13px] font-bold text-muted-foreground">out of 100</Text>
        <Text className="text-[13px] font-extrabold uppercase text-foreground" style={{ letterSpacing: 1 }}>
          {bandLabel(swap.band)}
        </Text>
      </View>
    </Pressable>
  );
}
