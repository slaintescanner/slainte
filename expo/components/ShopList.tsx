import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";

import { ProductThumb } from "@/components/ProductRow";
import { Button } from "@/components/ui/Button";
import { bandColor, bandInk } from "@/lib/bands";
import { emptyShoppingList, markShoppingItem, type ShoppingItem, useShoppingList } from "@/lib/shopping-list";
import { symbolProps } from "@/lib/symbols";
import { barShadow } from "@/lib/tabs";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";
import {
  addToTrolleyScript,
  sameShopProduct,
  shopProductId,
  TROLLEY_ON,
  TROLLEY_SHOPS,
  type TrolleyNotice,
  trolleyPill,
  type TrolleyReport,
} from "@/lib/trolley";

export type ShopListHandle = { report(r: TrolleyReport): void };

type Props = {
  shopId: string;
  shopName: string;
  /** The page the shop browser shows now. */
  page: { url: string; loading: boolean };
  /** False where the shop's site cannot be shown, so nothing can be added. */
  canFill: boolean;
  startOpen: boolean;
  bottom: number;
  /** Where the shop's page starts, under the address bar: the floating notice sits just below. */
  top: number;
  open(url: string): void;
  run(script: string): void;
  /** Told when the panel opens and closes, so nothing else sits on top of it. */
  onShown(shown: boolean): void;
};

const PATIENCE_MS = 25000;

/**
 * The agent's shopping list inside the shop. With the helper off (TROLLEY_ON), a tap opens the item in
 * the shop and ticks it off. With it on, "Fill trolley" opens each product on the shop's own
 * site and presses the shop's own Add button, one at a time, and stops the moment the shop asks
 * for anything, such as signing in. It never goes near checkout or payment.
 */
export const ShopList = forwardRef<ShopListHandle, Props>(function ShopList(
  { shopId, shopName, page, canFill, startOpen, bottom, top, open, run, onShown },
  ref,
) {
  const c = useThemeColors();
  const shadow = { boxShadow: barShadow[useAppColorScheme()] };
  const { items: all, refresh } = useShoppingList();
  const items = all.filter((i) => i.shop === shopId);
  const waiting = items.filter((i) => i.status === "pending");
  const helper = TROLLEY_ON && TROLLEY_SHOPS.has(shopId);
  const fillable = helper ? waiting.filter((i) => shopProductId(i.url) !== null) : [];
  const { height } = useWindowDimensions();
  // Products Sláinte can add come first, then the ones to pick, then what is already done.
  // Without the helper the list keeps its aisle order, with what is done at the bottom.
  const rank = (i: ShoppingItem) => (i.status === "added" ? 3 : i.status === "failed" ? 2 : helper && shopProductId(i.url) === null ? 1 : 0);
  const rows = [...items].sort((a, b) => rank(a) - rank(b));
  const picks = waiting.length - fillable.length;
  const [shown, setShown] = useState(startOpen);
  const covering = shown && items.length > 0;
  useEffect(() => {
    onShown(covering);
  }, [covering, onShown]);
  const [filling, setFilling] = useState(false);
  // The floating notice over the shop's page: progress, what the shop asked for, or the result.
  const [notice, setNotice] = useState<TrolleyNotice | null>(null);
  const tally = useRef({ of: 0, added: 0 });
  const job = useRef<{ item: ShoppingItem; product: string; phase: "opening" | "adding" } | null>(null);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(items);
  latest.current = items;
  const done = useRef(new Set<string>());

  useEffect(() => {
    refresh();
  }, [refresh]);

  const rest = () => {
    if (watchdog.current) clearTimeout(watchdog.current);
    watchdog.current = null;
  };
  const stop = (why: TrolleyNotice | null) => {
    rest();
    job.current = null;
    setFilling(false);
    setNotice(why);
  };
  const guard = () => {
    rest();
    watchdog.current = setTimeout(() => stop({ kind: "slow" }), PATIENCE_MS);
  };
  const next = () => {
    // A name to look for has no Add button to press: it stays for the shopper to pick.
    const item = latest.current.find((i) => i.status === "pending" && !done.current.has(i.id) && shopProductId(i.url) !== null);
    if (!item) {
      const left = latest.current.filter((i) => i.status === "pending" && shopProductId(i.url) === null).length;
      return stop({ kind: "done", added: tally.current.added, picks: left });
    }
    done.current.add(item.id);
    setNotice({ kind: "filling", at: Math.min(done.current.size, tally.current.of), of: tally.current.of, name: item.name });
    job.current = { item, product: shopProductId(item.url) ?? "", phase: "opening" };
    guard();
    open(item.url);
  };
  const start = () => {
    done.current = new Set();
    tally.current = { of: latest.current.filter((i) => i.status === "pending" && shopProductId(i.url) !== null).length, added: 0 };
    setFilling(true);
    // Step out of the way: the shopper watches the shop's own page, and sees whatever it asks for.
    setShown(false);
    next();
  };

  // The product's page has arrived: press the shop's Add button on it.
  useEffect(() => {
    const j = job.current;
    if (!j || j.phase !== "opening" || page.loading || !sameShopProduct(page.url, j.item.url)) return;
    j.phase = "adding";
    guard();
    run(addToTrolleyScript(j.product));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.url, page.loading]);

  useEffect(() => rest, []);

  useImperativeHandle(ref, () => ({
    report(r) {
      const j = job.current;
      if (!j || r.id !== j.product) return;
      if (r.state === "added") {
        markShoppingItem(j.item.id, "added");
        tally.current.added += 1;
        return next();
      }
      if (r.state === "missing") {
        markShoppingItem(j.item.id, "failed");
        return next();
      }
      done.current.delete(j.item.id);
      stop({ kind: r.state === "signin" ? "signin" : "unsure" });
    },
  }));

  if (items.length === 0) return null;
  const pill = notice ? trolleyPill(notice, shopName) : null;
  const act = () => {
    if (pill?.action === "stop") return stop(null);
    if (pill?.action === "carry-on") return start();
    setNotice(null);
    setShown(true);
  };

  return (
    <>
      {pill && notice ? (
        <Animated.View
          key={notice.kind}
          entering={FadeInUp.duration(220)}
          exiting={FadeOutUp.duration(160)}
          style={{ position: "absolute", left: 12, right: 12, top: top + 8 }}
        >
          {/* Classes go on a plain View: the animated wrapper only places and fades it. */}
          <View
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            className="flex-row items-center gap-item rounded-[28px] border border-border bg-card py-[8px] pl-inset pr-[8px]"
            style={shadow}
          >
          {pill.busy ? (
            <ActivityIndicator color={c.primary} />
          ) : (
            <SymbolView
              {...symbolProps(
                notice.kind === "done" ? "checkmark.circle" : notice.kind === "signin" ? "person.crop.circle" : "exclamationmark.circle",
                { android: notice.kind === "done" ? "check_circle" : notice.kind === "signin" ? "account_circle" : "error" },
              )}
              tintColor={c.primary}
              size={24}
            />
          )}
          <View className="flex-1">
            <Text numberOfLines={1} className="text-[15px] font-extrabold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {pill.title}
            </Text>
            <Text numberOfLines={pill.busy ? 1 : 3} className="text-[13px] text-muted-foreground" style={{ lineHeight: 17 }}>
              {pill.detail}
            </Text>
          </View>
          {pill.actionLabel ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={pill.actionLabel}
              onPress={act}
              className={`min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-[16px] active:opacity-70 ${pill.action === "stop" ? "bg-muted" : "bg-primary"}`}
            >
              <Text className={`text-[14px] font-extrabold ${pill.action === "stop" ? "text-foreground" : "text-primary-foreground"}`}>
                {pill.actionLabel}
              </Text>
            </Pressable>
          ) : null}
          {pill.busy ? null : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss"
              onPress={() => setNotice(null)}
              className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
            >
              <SymbolView {...symbolProps("xmark", { android: "close" })} tintColor={c.mutedForeground} size={16} />
            </Pressable>
          )}
          </View>
        </Animated.View>
      ) : null}
      {shown ? (
        <View
          className="absolute left-[16px] right-[16px] rounded-card border border-border bg-card p-inset"
          style={{ bottom: bottom + 64 + 10, ...shadow }}
        >
          <View className="min-h-[44px] flex-row items-center">
            <View className="flex-1">
              <Text accessibilityRole="header" className="text-[18px] font-extrabold text-foreground">
                Your list
              </Text>
              <Text className="text-[13px] text-muted-foreground">
                {waiting.length === 0
                  ? "All done"
                  : !helper
                    ? `${waiting.length} of ${items.length} left. Tap one to find it.`
                  : [fillable.length > 0 ? `${fillable.length} ready to add` : null, picks > 0 ? `${picks} to pick yourself` : null]
                      .filter(Boolean)
                      .join(", ")}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear this list"
              onPress={() => {
                stop(null);
                emptyShoppingList(shopId);
              }}
              className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
            >
              <Text className="text-[15px] font-bold text-primary">Clear</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hide this list"
              onPress={() => setShown(false)}
              className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
            >
              <SymbolView {...symbolProps("xmark", { android: "close" })} tintColor={c.mutedForeground} size={16} />
            </Pressable>
          </View>
          <FlatList
            data={rows}
            keyExtractor={(i) => i.id}
            style={{ maxHeight: Math.max(232, Math.round(height * 0.42)) }}
            renderItem={({ item }) => {
              const active = filling && job.current?.item.id === item.id;
              const search = shopProductId(item.url) === null;
              // With no helper to add it, a tap opens the item and ticks it off, product page or search.
              const look = search || !helper;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name}, ${item.status === "added" ? (look ? "ticked off" : "in your trolley") : item.status === "failed" ? "not found" : look ? "to pick" : "to add"}. ${look ? `Find it in ${shopName}` : "Open its page"}`}
                  disabled={filling}
                  onPress={() => {
                    open(item.url);
                    if (!look) return;
                    // The shop's results are underneath: tick it off and step out of the way.
                    if (item.status !== "added") markShoppingItem(item.id, "added");
                    setShown(false);
                  }}
                  className="min-h-[60px] flex-row items-center gap-item border-t border-border py-stack active:opacity-70"
                  style={{ opacity: item.status === "added" ? 0.55 : 1 }}
                >
                  {active ? (
                    <ActivityIndicator color={c.primary} />
                  ) : (
                    <SymbolView
                      {...symbolProps(
                        item.status === "added" ? "checkmark.circle" : search ? "magnifyingglass" : item.status === "failed" ? "xmark.circle" : helper ? "plus.circle" : "circle",
                        { android: item.status === "added" ? "check_circle" : search ? "search" : item.status === "failed" ? "cancel" : helper ? "add_circle" : "radio_button_unchecked" },
                      )}
                      tintColor={item.status === "added" ? c.primary : c.mutedForeground}
                      size={22}
                    />
                  )}
                  <ProductThumb uri={item.imageUrl} size={44} />
                  <View className="flex-1">
                    <Text numberOfLines={2} className="text-[15px] font-semibold text-foreground" style={{ lineHeight: 20 }}>
                      {item.amount ? `${item.name}, ${item.amount}` : item.name}
                    </Text>
                    {search && item.status !== "added" ? (
                      <Text className="text-[13px] text-muted-foreground">Tap to pick one in {shopName}</Text>
                    ) : item.status === "failed" ? (
                      <Text className="text-[13px] text-muted-foreground">No Add button on its page. Tap to look.</Text>
                    ) : item.brand ? (
                      <Text numberOfLines={1} className="text-[13px] text-muted-foreground">
                        {item.brand}
                      </Text>
                    ) : null}
                  </View>
                  {item.score !== null ? (
                    <View className="min-w-[34px] items-center rounded-full px-[8px] py-[2px]" style={{ backgroundColor: bandColor(item.band) }}>
                      <Text style={{ fontSize: 13, fontWeight: "800", color: bandInk(item.band), fontVariant: ["tabular-nums"] }}>{item.score}</Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            }}
          />
          {!helper ? null : !canFill ? (
            <Text className="pt-stack text-[14px] text-muted-foreground" style={{ lineHeight: 19 }}>
              Filling the trolley works in the phone app, where the {shopName} website opens.
            </Text>
          ) : filling ? (
            <Button variant="tinted" className="mt-item rounded-full" onPress={() => stop(null)}>
              Stop
            </Button>
          ) : fillable.length > 0 ? (
            <Button className="mt-item rounded-full" onPress={start}>
              {`Fill trolley (${fillable.length})`}
            </Button>
          ) : null}
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        testID="jump-to-list"
        accessibilityLabel={`Jump to list, ${waiting.length} left`}
        onPress={() => {
          setShown(false);
          const href = { pathname: "/plus/list/[shop]", params: { shop: shopId } } as const;
          // Opened from the list page: go back to it rather than stacking a second copy.
          if (startOpen) router.dismissTo(href);
          else router.push(href);
        }}
        className="absolute left-[16px] min-h-[48px] flex-row items-center gap-stack rounded-full bg-primary px-[18px] active:opacity-80"
        style={{ bottom: bottom + 8, ...shadow }}
      >
        {filling ? (
          <ActivityIndicator color={c.primaryForeground} />
        ) : (
          <SymbolView {...symbolProps("list.bullet", { android: "format_list_bulleted" })} tintColor={c.primaryForeground} size={18} />
        )}
        <Text className="text-[15px] font-extrabold text-primary-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          Jump to list
        </Text>
      </Pressable>
    </>
  );
});
