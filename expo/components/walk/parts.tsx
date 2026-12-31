import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { type ReactNode, useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SFSymbol } from "sf-symbols-typescript";

import { symbolProps } from "@/lib/symbols";
import { hairline, useAppColorScheme, useThemeColors, walkColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Glyph = { sf: SFSymbol; android?: string };
const glyph = (g: Glyph) => symbolProps(g.sf, g.android ? { android: g.android as never } : {});

/** Headings in the walking section: forest green in the light, the plain ink in the dark. */
export const HEADING = "text-primary dark:text-foreground";
/** A card in the walking section. */
export const CARD = "rounded-[20px] bg-card";
export const cardEdge = { borderWidth: hairline } as const;

/** Leaves the walking section for the rest of Sláinte. */
export function leaveWalking() {
  if (router.canDismiss()) router.dismissTo("/(tabs)/account");
  else router.replace("/(tabs)/account");
}

/** The top of a tab's own screen: the way back to Sláinte, then the screen's name. */
export function WalkTop({ title, lead, right, mark }: { title: string; lead?: string | undefined; right?: ReactNode; mark?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  return (
    <View className="bg-background px-margin pb-stack" style={{ paddingTop: insets.top + 4 }}>
      <View className="min-h-[44px] flex-row items-center justify-between">
        <Pressable accessibilityRole="button" accessibilityLabel="Back to Sláinte" onPress={leaveWalking} className="-ml-[6px] min-h-[44px] flex-row items-center gap-inline pr-item active:opacity-60">
          <SymbolView {...symbolProps("chevron.left")} tintColor={c.mutedForeground} size={16} />
          <Text className={cn("text-[15px] font-extrabold", HEADING)} style={{ letterSpacing: 1.6 }}>
            SLÁINTE
          </Text>
        </Pressable>
        {right}
      </View>
      <View className="flex-row items-center gap-item">
        <View className="flex-1">
          <Text accessibilityRole="header" className={cn("text-[34px] font-extrabold", HEADING)} style={{ lineHeight: 40, letterSpacing: -0.6 }}>
            {title}
          </Text>
          {lead ? <Text className="text-[17px] text-muted-foreground">{lead}</Text> : null}
        </View>
        {mark}
      </View>
    </View>
  );
}

/** The owner's handwriting beside a walking heading: transparent PNGs 480 wide, inked in the
 * heading colour of each appearance. */
function Handwriting({ source, label, height, width = 142 }: { source: number; label: string; height: number; width?: number }) {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  return <Image source={source} accessibilityLabel={label} contentFit="contain" tintColor={scheme === "dark" ? c.foreground : c.primary} style={{ width, height }} />;
}

/** "Féilire" (Irish for calendar), finishing the Training calendar title on its line. Read aloud by the title. */
export function CalendarSignature() {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ marginBottom: 1 }}>
      <Handwriting source={require("../../assets/walkmap/feilire-wordmark.png")} label="" height={44} width={153} />
    </View>
  );
}

/** "Siúlóidí" (Irish for walks), beside the walks heading. */
export function WalksSignature() {
  return <Handwriting source={require("../../assets/walkmap/siuloidi-wordmark.png")} label="Siúlóidí" height={45} />;
}

/** "Fúm féin" (Irish for about myself), beside the You heading. */
export function YouSignature() {
  return <Handwriting source={require("../../assets/walkmap/fum-fein-wordmark.png")} label="Fúm féin" height={38} />;
}

/** The top of a screen reached from a tab: back, its name, and at most one action. */
export function SubHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  return (
    <View className="flex-row items-center gap-inline bg-background px-item pb-inline" style={{ paddingTop: insets.top + 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/walk")))}
        className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary"
      >
        <SymbolView {...symbolProps("chevron.left")} tintColor={c.foreground} size={20} />
      </Pressable>
      <Text accessibilityRole="header" numberOfLines={1} className={cn("flex-1 text-[22px] font-extrabold", HEADING)}>
        {title}
      </Text>
      {right ?? <View className="w-[44px]" />}
    </View>
  );
}

export function IconButton({ label, icon, onPress }: { label: string; icon: Glyph; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="h-[44px] w-[44px] items-center justify-center rounded-full active:bg-secondary">
      <SymbolView {...glyph(icon)} tintColor={c.foreground} size={20} />
    </Pressable>
  );
}

/** The walking section's main action: the bright green with its dark ink, in light and dark alike. */
export function AccentButton({ label, icon, onPress, disabled, className, testID }: { label: string; icon?: Glyph; onPress: () => void; disabled?: boolean; className?: string; testID?: string }) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn("min-h-[52px] flex-row items-center justify-center gap-stack rounded-[16px] px-inset active:opacity-80", className)}
      style={{ backgroundColor: walkColors.accent, opacity: disabled ? 0.5 : 1 }}
    >
      {icon ? <SymbolView {...glyph(icon)} tintColor={walkColors.accentInk} size={20} /> : null}
      <Text className="text-[17px] font-bold" style={{ color: walkColors.accentInk }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A second action beside the main one: outlined, in the heading colour. */
export function OutlineButton({ label, icon, onPress, disabled, className, danger }: { label: string; icon?: Glyph; onPress: () => void; disabled?: boolean; className?: string; danger?: boolean }) {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const ink = danger ? c.destructive : scheme === "dark" ? c.foreground : walkColors.forest;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn("min-h-[52px] flex-row items-center justify-center gap-stack rounded-[16px] px-inset active:bg-secondary", className)}
      style={{ borderWidth: 1.5, borderColor: ink, opacity: disabled ? 0.5 : 1 }}
    >
      {icon ? <SymbolView {...glyph(icon)} tintColor={ink} size={18} /> : null}
      <Text className="text-[17px] font-bold" style={{ color: ink }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** One figure with its name beneath it. */
export function Stat({ value, label, size = 22, testID }: { value: string; label: string; size?: number; testID?: string }) {
  return (
    <View className="flex-1 items-center gap-inline">
      <Text testID={testID} numberOfLines={1} adjustsFontSizeToFit className={cn("font-extrabold", HEADING)} style={{ fontSize: size, lineHeight: Math.round(size * 1.22), fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text numberOfLines={1} className="text-[13px] text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}

/** Figures side by side with a hairline between them. */
export function StatRow({ children }: { children: ReactNode[] }) {
  const items = children.filter(Boolean);
  return (
    <View className="flex-row items-stretch">
      {items.map((child, i) => (
        <View key={i} className="flex-1 flex-row">
          {i > 0 ? <View className="my-inline bg-border" style={{ width: hairline }} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

/** A choice between a few views of the same thing. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const c = useThemeColors();
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} className="flex-row rounded-[14px] bg-card p-[3px]" style={{ borderWidth: hairline, borderColor: c.border }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            aria-selected={on}
            onPress={() => onChange(o.value)}
            className="min-h-[44px] flex-1 items-center justify-center rounded-[11px] px-inline active:opacity-70"
            style={on ? { backgroundColor: walkColors.accent } : undefined}
          >
            <Text numberOfLines={1} className="text-[15px] font-semibold" style={{ color: on ? walkColors.accentInk : c.mutedForeground }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A round control floating on a map. */
export function MapButton({ label, icon, onPress, on }: { label: string; icon: Glyph; onPress: () => void; on?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={on === undefined ? {} : { selected: on }}
      onPress={onPress}
      className="h-[44px] w-[44px] items-center justify-center rounded-full bg-card active:bg-secondary"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}
    >
      <SymbolView {...glyph(icon)} tintColor={on === false ? c.mutedForeground : c.foreground} size={20} />
    </Pressable>
  );
}

/** A short state marker on a map: recording, paused or the state of the phone's fix. */
export function StatusPill({ color, title, sub }: { color: string; title: string; sub?: string | null }) {
  return (
    <View accessibilityLiveRegion="polite" className="flex-row items-center gap-stack rounded-full bg-card px-item py-stack" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.2)" }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
      <View>
        <Text className="text-[14px] font-bold text-foreground">{title}</Text>
        {sub ? <Text className="text-[12px] text-muted-foreground">{sub}</Text> : null}
      </View>
    </View>
  );
}

/** A short message standing in for content that is waiting, missing or failed. */
export function Note({ text, action, onPress }: { text: string; action?: string; onPress?: () => void }) {
  return (
    <View className="items-center gap-item px-margin py-group">
      <Text className="text-center text-[17px] text-muted-foreground" style={{ lineHeight: 23 }}>
        {text}
      </Text>
      {action && onPress ? <OutlineButton label={action} onPress={onPress} className="min-h-[44px]" /> : null}
    </View>
  );
}

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <View className="gap-item px-margin">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="h-[84px] rounded-[20px] bg-muted" />
      ))}
    </View>
  );
}

/**
 * Draws a map only while its screen is the one open. The tabs keep every screen alive, and each
 * map is a web view of its own, so without this a phone would hold several maps at once.
 */
export function WhenOpen({ children }: { children: ReactNode }) {
  const scheme = useAppColorScheme();
  const [open, setOpen] = useState(false);
  useFocusEffect(
    useCallback(() => {
      setOpen(true);
      return () => setOpen(false);
    }, []),
  );
  return open ? <>{children}</> : <View style={{ flex: 1, backgroundColor: walkColors.land[scheme] }} />;
}
