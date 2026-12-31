import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ShopList, type ShopListHandle } from "@/components/ShopList";
import {
  type ShopPage,
  type ShopPageDetails,
  ShopWeb,
  type ShopWebHandle,
  shopWebAvailable,
} from "@/components/ShopWeb";
import {
  getProduct,
  getShopPage,
  scoreShopImages,
  scoreShopOnline,
  scoreShopPage,
  type ScoreShopPageOutput,
} from "@/lib/api.gen";
import { bandColor, bandInk } from "@/lib/bands";
import { hasLabelTalk, webAddress } from "@/lib/browse-rule";
import { siteLabel } from "@/lib/shop-address";
import { createShopPhotoFallback } from "@/lib/shop-photo-fallback";
import { setShopFinding, setShopMiss, setShopResult, shopResult, type ShopResult, takeShopGo, takeShopVisit } from "@/lib/shop-result";
import { symbolProps } from "@/lib/symbols";
import { barShadow } from "@/lib/tabs";
import { useAppColorScheme, useThemeColors } from "@/lib/theme";

// One shop's own website inside Sláinte. The site is not changed: Sláinte adds only the top bar
// and the floating bubble. Every product page is scored the moment its label shows: from the
// catalogue when the page is a product Sláinte already holds, otherwise from the ingredients and
// nutrition the page itself states. A page that states neither is looked up by its name, in the
// catalogue and Open Food Facts together. When that finds no exact product, the label is read off
// the product's own photos on the page and, at the same time, searched for on the web by the
// product's name. Only when neither finds one does the bubble say "Check product"; no score is
// ever guessed.
//
// Browse Web is the same browser with an address to type (`open`). There nothing leaves the phone
// until a page is a product that lists what is inside it, and the bubble only shows on such a page.
const samePage = (a: string, b: string) => a.split(/[?#]/)[0] === b.split(/[?#]/)[0];

function toResult(r: ScoreShopPageOutput): ShopResult | null {
  if (r.status !== "scored" || r.score === null || !r.name) return null;
  return {
    barcode: r.barcode,
    fromPage: r.basis === "page",
    byName: r.byName === true,
    fromImages: false,
    score: r.score,
    band: r.band,
    name: r.name,
    brand: r.brand,
    imageUrl: r.imageUrl,
    headline: r.headline,
    summary: r.summary,
    swap: r.swap,
    swapInShop: r.swapInShop === true,
    swapUrl: r.swapUrl ?? null,
  };
}

export type BrowserPlace = { id: string; name: string; url: string; start: string };

export function ShopBrowser({ shop, showList = false, open = false }: { shop: BrowserPlace; showList?: boolean; open?: boolean }) {
  const shopList = useRef<ShopListHandle>(null);
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const shadow = { boxShadow: barShadow[useAppColorScheme()] };
  const web = useRef<ShopWebHandle>(null);
  // Where the browser starts: the shop's own product, or on Browse Web the last address typed.
  const [first, setFirst] = useState(shop.start);
  const [typed, setTyped] = useState<string | null>(null);
  // Browse Web only: the open page is a product that lists what is inside it.
  const [labelled, setLabelled] = useState(false);
  const [listShown, setListShown] = useState(false);
  // Measured, so the trolley notice floats just under the address bar on every phone.
  const [barHeight, setBarHeight] = useState(insets.top + 52);
  const [page, setPage] = useState<ShopPage>({
    url: first,
    canGoBack: false,
    loading: shopWebAvailable && first !== "",
  });
  const [match, setMatch] = useState<ShopResult | null>(null);
  const [looking, setLooking] = useState(true);
  // The page being scored. It follows the shop's own moves between products, which often happen
  // without a reload, so it comes from the page itself as well as from the browser.
  const [address, setAddress] = useState(first);
  const current = useRef(address);
  const latest = useRef<ShopPageDetails | null>(null);
  const feed = useRef<((d: ShopPageDetails) => void) | null>(null);
  const opening = useRef(false);
  const moved = (url: string) => {
    const next = url.split("#")[0] ?? "";
    if (samePage(next, current.current)) return;
    current.current = next;
    setAddress(next);
  };
  const onDetails = (d: ShopPageDetails) => {
    latest.current = d;
    moved(d.url);
    feed.current?.(d);
  };

  // Coming back from the sheet with "Find it in this shop": go there. A score the sheet got from
  // the shopper's screenshots shows in the bubble.
  useFocusEffect(
    useCallback(() => {
      opening.current = false;
      const scored = shopResult();
      if (scored) setMatch(scored);
      const url = takeShopVisit();
      if (url) web.current?.open(url);
      // The sheet asked for another screen: open it only once the sheet has finished closing.
      const go = takeShopGo();
      if (!go) return;
      const timer = setTimeout(() => (go.back ? router.dismissTo(go.href) : router.push(go.href)), 350);
      return () => clearTimeout(timer);
    }, []),
  );

  // Score the open page at once, without waiting for it to finish loading. Two things run side
  // by side: the address alone, which answers straight away for a product Sláinte already holds,
  // and each report the page sends of its own label, scored the moment it arrives. A fuller
  // report replaces an earlier one. A page still unscored a moment later is looked up by its
  // name, once; a score from the page's own label always replaces one found by name. Any failure
  // leaves "Check product".
  useEffect(() => {
    setLabelled(false);
    setMatch(null);
    setShopResult(null);
    setShopMiss(null);
    setShopFinding(false);
    setLooking(true);
    if (!/^https?:/i.test(address)) {
      setLooking(false);
      return;
    }
    const started = Date.now();
    const patience = shopWebAvailable ? 4000 : 0;
    let stale = false;
    let held = false;
    let rank = 0;
    let named: ReturnType<typeof setTimeout> | null | undefined;
    let busy = false;
    let waiting = 0;
    let next: ShopPageDetails | null = null;
    let nameMiss = false;
    const show = (result: ShopResult | null) => {
      // A product Sláinte already holds is never replaced by a reading of the page.
      const level = result ? (result.byName ? 1 : result.fromImages ? 2 : result.fromPage ? 3 : 4) : 0;
      if (stale || !result || level < rank) return;
      rank = level;
      held = level === 4;
      setMatch(result);
      setShopResult(result);
      setLooking(false);
    };
    const settle = () => {
      if (!stale && waiting === 0 && !next && Date.now() - started >= patience) setLooking(false);
    };
    const run = async () => {
      if (busy) return;
      busy = true;
      while (next && !stale && !held) {
        const d = next;
        next = null;
        waiting += 1;
        try {
          show(
            toResult(
              await scoreShopPage({
                url: address,
                name: d.name.slice(0, 400),
                brand: d.brand.slice(0, 200),
                gtins: d.gtins.slice(0, 8).map((g) => g.slice(0, 40)),
                text: d.text.slice(0, 60000),
                product: d.product,
              }),
            ),
          );
        } catch {
          // The next report tries again.
        } finally {
          waiting -= 1;
        }
      }
      busy = false;
      photos.flush();
      settle();
    };
    // Last, the label printed in the product's own photos, for a page whose text has none.
    const byPhotos = async (d: ShopPageDetails) => {
      if (stale || rank > 0 || d.images.length === 0) return;
      waiting += 1;
      try {
        const r = await scoreShopImages({
          url: address,
          name: d.name.slice(0, 400),
          brand: d.brand.slice(0, 200),
          product: d.product,
          images: d.images,
        });
        if (r.status === "scored" && r.score !== null && r.name) {
          show({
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
          });
        }
      } catch {
        // Leaves "Check product".
      } finally {
        waiting -= 1;
        settle();
      }
    };
    // The product's label searched for on the web by its name. It starts with the page's first
    // report of a product, so it runs while the page's own label and the name are still being
    // tried, and whichever of those scores first stands. A page that renames its product as it
    // loads is asked about once more, never a third time.
    let searchedFor = "";
    let searches = 0;
    let finding = 0;
    const byOnline = async (d: ShopPageDetails, early: boolean) => {
      const name = d.name.trim();
      if (stale || rank > 0 || name.length < 2 || name === searchedFor || searches >= 2) return;
      searchedFor = name;
      searches += 1;
      waiting += 1;
      finding += 1;
      setShopFinding(true);
      try {
        const r = await scoreShopOnline({
          url: address,
          name: d.name.slice(0, 400),
          ...(d.brand ? { brand: d.brand.slice(0, 200) } : {}),
          ...(early ? { early: true } : {}),
          product: d.product,
        });
        // A score that arrived meanwhile from the page itself stands, and so does a newer name.
        if (!stale && rank === 0 && name === searchedFor && r.status === "scored" && r.score !== null && r.name) {
          show({
            barcode: null,
            fromPage: true,
            byName: false,
            fromImages: true,
            fromOnline: true,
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
          });
        }
      } catch {
        // Leaves "Check product".
      } finally {
        waiting -= 1;
        finding -= 1;
        if (!stale && finding === 0) setShopFinding(false);
        settle();
      }
    };
    const photos = createShopPhotoFallback<ShopPageDetails>(
      () => !stale && rank === 0 && !busy && !next,
      (d) => void byPhotos(d),
    );
    const byName = async () => {
      named = null;
      const d = latest.current;
      if (stale || rank > 0 || !d || !d.name || !samePage(d.url, address)) return;
      waiting += 1;
      try {
        const r = await scoreShopPage({
          url: address,
          name: d.name.slice(0, 400),
          brand: d.brand.slice(0, 200),
          product: d.product,
          byName: true,
        });
        if (r.status === "unscored" && !stale && rank === 0) {
          nameMiss = true;
          setShopMiss({ name: r.name ?? d.name, near: r.near ?? [] });
          void byOnline(d, false);
          const now = latest.current;
          if (now && now.name && now.images.length > 0 && samePage(now.url, address)) photos.request(now);
        }
        show(toResult(r));
      } catch {
        // Leaves "Check product".
      } finally {
        waiting -= 1;
        settle();
      }
    };
    feed.current = (d) => {
      if (held || !samePage(d.url, address)) return;
      if (open) {
        if (!hasLabelTalk(d)) return;
        setLabelled(true);
      }
      // The label gets a head start; the name is only asked about when it has not scored.
      if (d.name && d.product) void byOnline(d, true);
      if (d.name && named === undefined) named = setTimeout(() => void byName(), Math.max(0, 1200 - (Date.now() - started)));
      if (d.text || d.gtins.length > 0) {
        next = d;
        void run();
      }
      if (nameMiss && d.images.length > 0) photos.request(d);
    };
    waiting += 1;
    void (async () => {
      // An address alone says nothing on Browse Web, so where someone browses is never sent.
      if (open) {
        waiting -= 1;
        return;
      }
      try {
        show(toResult(await scoreShopPage({ url: address })));
      } catch {
        // An older server only knows linked pages: fall back to those. No score rather than a wrong one.
        try {
          const { barcode } = await getShopPage({ url: address });
          const product = barcode ? (await getProduct({ barcode })).product : null;
          if (barcode && product && product.score !== null) {
            show({
              barcode,
              fromPage: false,
              score: product.score,
              band: product.band,
              name: product.name,
              brand: product.brand,
              byName: false,
              fromImages: false,
              imageUrl: product.imageUrl,
              headline: product.headline,
              summary: product.summary,
              swap: null,
              swapInShop: false,
              swapUrl: null,
            });
          }
        } catch {
          // Leaves "Check product".
        }
      } finally {
        waiting -= 1;
        settle();
      }
    })();
    if (latest.current) feed.current(latest.current);
    const timer = setTimeout(settle, patience + 100);
    return () => {
      stale = true;
      setShopFinding(false);
      clearTimeout(timer);
      if (named) clearTimeout(named);
      feed.current = null;
    };
  }, [address, open]);

  // The bubble and the "Better pick" pill open the same sheet. A second tap while it is opening is
  // dropped: two sheets opening at once close the app on iPhone.
  const openSheet = () => {
    if (opening.current) return;
    opening.current = true;
    router.push({ pathname: "/shop-check", params: open ? { shop: siteLabel(address), url: address } : { shop: shop.name, shopId: shop.id, url: address } });
  };

  const leave = () => (router.canGoBack() ? router.back() : router.replace("/shops"));

  const go = () => {
    const next = webAddress(typed ?? "");
    setTyped(null);
    if (!next) return;
    if (next === first) web.current?.open(next);
    else setFirst(next);
    if (!shopWebAvailable) moved(next);
  };
  const place = siteLabel(page.url) || siteLabel(first) || siteLabel(shop.url);

  const icon = "h-[44px] w-[44px] items-center justify-center active:opacity-60";
  const bubble = !open || labelled || match !== null;
  return (
    <KeyboardAvoidingView className="flex-1 bg-background" style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} enabled={open && !first}>
      <View
        className="flex-row items-center border-b border-border bg-background px-[4px] pb-[4px]"
        style={{ paddingTop: insets.top + 4 }}
        onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          className={icon}
          onPress={() => (page.canGoBack ? web.current?.goBack() : leave())}
        >
          <SymbolView
            {...symbolProps("chevron.left", { android: "chevron_left" })}
            tintColor={c.foreground}
            size={22}
          />
        </Pressable>
        <View className={`mx-[4px] flex-1 justify-center rounded-full bg-muted px-inset ${open ? "min-h-[44px]" : "min-h-[36px]"}`}>
          {open ? (
            <TextInput
              value={typed ?? (first ? place : "")}
              onChangeText={setTyped}
              onFocus={() => setTyped(typed ?? (first ? page.url : ""))}
              onBlur={() => setTyped(null)}
              onSubmitEditing={go}
              selectTextOnFocus
              autoFocus={!first}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="web-search"
              returnKeyType="go"
              placeholder="Search or type a website"
              placeholderTextColor={c.mutedForeground}
              accessibilityLabel="Search or type a website"
              className="min-h-[44px] text-center text-[15px] text-foreground outline-none"
            />
          ) : (
            <Text accessibilityLabel={`Website address, ${place}`} numberOfLines={1} className="text-center text-[15px] text-foreground">
              {place}
            </Text>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Refresh"
          accessibilityState={{ disabled: !shopWebAvailable || !first }}
          disabled={!shopWebAvailable || !first}
          className={`${icon} ${shopWebAvailable && first ? "" : "opacity-40"}`}
          onPress={() => web.current?.reload()}
        >
          {page.loading ? (
            <ActivityIndicator color={c.mutedForeground} />
          ) : (
            <SymbolView
              {...symbolProps("arrow.clockwise", { android: "refresh" })}
              tintColor={c.foreground}
              size={20}
            />
          )}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          className={icon}
          onPress={leave}
        >
          <SymbolView
            {...symbolProps("xmark", { android: "close" })}
            tintColor={c.foreground}
            size={20}
          />
        </Pressable>
      </View>

      {!first ? (
        <View className="flex-1 items-center gap-item px-margin pt-group">
          <Text accessibilityRole="header" className="text-center text-[22px] font-extrabold text-foreground">
            Browse Web
          </Text>
          <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
            Open any shop. The score appears on products that list what is inside.
          </Text>
        </View>
      ) : shopWebAvailable ? (
        <ShopWeb
          ref={web}
          url={first}
          onPage={(p) => {
            setPage(p);
            moved(p.url);
          }}
          onMoved={moved}
          onDetails={onDetails}
          onTrolley={(r) => shopList.current?.report(r)}
        />
      ) : (
        <PreviewStandIn shop={open ? place : shop.name} match={match} looking={looking && !open} />
      )}

      {open ? null : (
        <ShopList
          ref={shopList}
          shopId={shop.id}
          shopName={shop.name}
          page={page}
          canFill={shopWebAvailable}
          startOpen={showList}
          bottom={insets.bottom + 20}
          top={barHeight}
          open={(url) => web.current?.open(url)}
          run={(script) => web.current?.run(script)}
          onShown={setListShown}
        />
      )}

      {match?.swap && !listShown ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Better alternative, ${match.swap.name}, score ${match.swap.score ?? ""}`}
          onPress={openSheet}
          className="absolute right-[16px] min-h-[44px] flex-row items-center gap-stack rounded-full border border-border bg-card px-inset active:opacity-80"
          style={{ bottom: insets.bottom + 20 + 64 + 10, ...shadow }}
        >
          <Text className="text-[13px] font-bold text-foreground">Better pick</Text>
          <View
            className="min-w-[32px] items-center rounded-full px-[8px] py-[2px]"
            style={{ backgroundColor: bandColor(match.swap.band) }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "800",
                color: bandInk(match.swap.band),
                fontVariant: ["tabular-nums"],
              }}
            >
              {match.swap.score}
            </Text>
          </View>
        </Pressable>
      ) : null}

      {bubble ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            match
              ? `Sláinte Score ${match.score} out of 100${match.band && match.band !== "__unknown__" ? `, ${match.band}` : ""}${match.swap ? ", better alternative available" : ""}`
              : looking
                ? "Sláinte, scoring this product"
                : "Sláinte, check product"
          }
          onPress={openSheet}
          className="absolute right-[16px] items-center justify-center rounded-full bg-card active:opacity-80"
          style={{
            bottom: insets.bottom + 20,
            width: 64,
            height: 64,
            borderWidth: 3,
            borderColor: c.primary,
            ...shadow,
          }}
        >
          {match ? (
            <>
              <Text
                className="text-foreground"
                style={{ fontSize: 23, lineHeight: 26, fontWeight: "800", fontVariant: ["tabular-nums"] }}
              >
                {match.score}
              </Text>
              <View
                style={{ width: 18, height: 4, borderRadius: 2, marginTop: 2, backgroundColor: bandColor(match.band) }}
              />
            </>
          ) : looking ? (
            <ActivityIndicator color={c.primary} />
          ) : (
            <SymbolView
              {...symbolProps("sparkles", { android: "auto_awesome" })}
              tintColor={c.primary}
              size={24}
            />
          )}
        </Pressable>
      ) : null}
    </KeyboardAvoidingView>
  );
}

// Quick view and older installs cannot show another website, so they show the product this page
// is tied to instead, clearly marked as a stand-in. The real shop page only appears on the phone.
function PreviewStandIn({
  shop,
  match,
  looking,
}: {
  shop: string;
  match: ShopResult | null;
  looking: boolean;
}) {
  return (
    <View className="flex-1 items-center justify-center gap-group bg-background px-margin">
      {looking ? (
        <View className="items-center gap-item">
          <View className="h-[200px] w-[200px] rounded-2xl bg-muted" />
          <View className="h-[20px] w-[220px] rounded-full bg-muted" />
        </View>
      ) : match ? (
        <View className="items-center gap-item">
          {match.imageUrl ? (
            <View className="h-[200px] w-[200px] overflow-hidden rounded-2xl bg-white p-[12px]">
              <Image
                source={{ uri: match.imageUrl }}
                contentFit="contain"
                accessibilityLabel={match.name}
                style={{ flex: 1 }}
              />
            </View>
          ) : null}
          <View className="items-center gap-inline">
            <Text
              accessibilityRole="header"
              className="text-center text-[20px] font-extrabold text-foreground"
              style={{ lineHeight: 25 }}
            >
              {match.name}
            </Text>
            {match.brand ? (
              <Text className="text-center text-[15px] text-muted-foreground">{match.brand}</Text>
            ) : null}
          </View>
        </View>
      ) : null}
      <Text className="text-center text-[15px] text-muted-foreground" style={{ lineHeight: 21 }}>
        {match
          ? `On a phone, this product’s page on the ${shop} website shows here. This preview can’t display other websites.`
          : `On a phone, the ${shop} website shows here. This preview can’t display other websites.`}
      </Text>
    </View>
  );
}
