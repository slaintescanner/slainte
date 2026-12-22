import { type ComponentType, forwardRef, type Ref, useImperativeHandle, useRef } from "react";
import { Platform, Text, TurboModuleRegistry, View } from "react-native";
import type { WebView as WebViewType, WebViewMessageEvent, WebViewNavigation, WebViewProps } from "react-native-webview";

import { Button } from "@/components/ui/Button";
import { WATCH_SHOP_PAGE } from "@/lib/shop-collect";
import { type TrolleyReport, trolleyReport } from "@/lib/trolley";

// The shop's own site needs the phone's web view. It is missing in Quick view and in an app
// installed before this was added, so it is only loaded where the phone has it.
const available = Platform.OS !== "web" && !!TurboModuleRegistry.get("RNCWebViewModule");
type WebViewComponent = ComponentType<WebViewProps & { ref?: Ref<WebViewType> }>;
const WebView: WebViewComponent | null = available
  ? (require("react-native-webview").WebView as WebViewComponent)
  : null;

export const shopWebAvailable = available;

export type ShopWebHandle = {
  goBack(): void;
  reload(): void;
  /** Go to another page of the shop. */
  open(url: string): void;
  /** Run a script in the open page. */
  run(script: string): void;
};
export type ShopPage = { url: string; canGoBack: boolean; loading: boolean };
/** What the open page states about its product: read only, the page is not changed. */
export type ShopPageDetails = {
  url: string;
  name: string;
  brand: string;
  gtins: string[];
  text: string;
  /** True when the page's own data says it is a product page. */
  product: boolean;
  /** Addresses of the product's own photos on the page. */
  images: { url: string; alt: string }[];
};

type Props = {
  url: string;
  onPage(page: ShopPage): void;
  /** The page moved to another address, with or without a reload. */
  onMoved(url: string): void;
  onDetails(details: ShopPageDetails): void;
  /** The trolley helper's word on the product it just tried to add. */
  onTrolley?: ((report: TrolleyReport) => void) | undefined;
};

/** The address the page reports when it moves to another product without reloading. */
function movedTo(data: string): string | null {
  try {
    const d = JSON.parse(data) as Record<string, unknown>;
    return d["slainte"] === 2 && typeof d["url"] === "string" ? d["url"] : null;
  } catch {
    return null;
  }
}

function detailsFrom(data: string): ShopPageDetails | null {
  try {
    const d = JSON.parse(data) as Record<string, unknown>;
    if (d["slainte"] !== 1 || typeof d["url"] !== "string") return null;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    const gtins = Array.isArray(d["gtins"]) ? d["gtins"].filter((g): g is string => typeof g === "string") : [];
    return {
      url: d["url"],
      name: text(d["name"]),
      brand: text(d["brand"]),
      gtins,
      text: text(d["text"]),
      product: d["product"] === true,
      images: (Array.isArray(d["images"]) ? d["images"] : [])
        .filter(
          (i): i is { url: string; alt?: unknown } =>
            !!i && typeof i === "object" && typeof (i as { url?: unknown }).url === "string",
        )
        .map((i) => ({ url: i.url.slice(0, 600), alt: text(i.alt).slice(0, 200) }))
        .slice(0, 8),
    };
  } catch {
    return null;
  }
}

/** The retailer's real website, untouched: its own pages, basket and checkout. */
export const ShopWeb = forwardRef<ShopWebHandle, Props>(function ShopWeb(
  { url, onPage, onMoved, onDetails, onTrolley },
  ref,
) {
  const web = useRef<WebViewType>(null);
  useImperativeHandle(ref, () => ({
    goBack: () => web.current?.goBack(),
    reload: () => web.current?.reload(),
    open: (to: string) => web.current?.injectJavaScript(`location.href = ${JSON.stringify(to)}; true;`),
    run: (script: string) => web.current?.injectJavaScript(script),
  }));
  // The watcher starts with the page and is started again at each stage of loading, in case the
  // phone skipped the first start. A second start only makes the running one look again.
  const watch = () => web.current?.injectJavaScript(WATCH_SHOP_PAGE);

  if (!WebView) {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background px-margin">
        <Text
          accessibilityRole="header"
          className="text-center text-[20px] font-extrabold text-foreground"
        >
          This shop can’t open here yet
        </Text>
        <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
          Shops open inside Sláinte on the newest version of the phone app.
        </Text>
      </View>
    );
  }

  return (
    <WebView
      ref={web}
      source={{ uri: url }}
      style={{ flex: 1 }}
      sharedCookiesEnabled
      allowsBackForwardNavigationGestures
      setSupportMultipleWindows={false}
      injectedJavaScriptBeforeContentLoaded={WATCH_SHOP_PAGE}
      injectedJavaScript={WATCH_SHOP_PAGE}
      onLoadStart={watch}
      onLoadProgress={watch}
      onLoadEnd={watch}
      onMessage={(e: WebViewMessageEvent) => {
        const trolley = trolleyReport(e.nativeEvent.data);
        if (trolley) return onTrolley?.(trolley);
        const moved = movedTo(e.nativeEvent.data);
        if (moved) return onMoved(moved);
        const details = detailsFrom(e.nativeEvent.data);
        if (details) onDetails(details);
      }}
      onNavigationStateChange={(s: WebViewNavigation) =>
        onPage({ url: s.url, canGoBack: s.canGoBack, loading: s.loading })
      }
      renderError={() => (
        <View className="absolute inset-0 items-center justify-center gap-item bg-background px-margin">
          <Text className="text-center text-[17px] text-foreground" style={{ lineHeight: 23 }}>
            The shop’s website didn’t load.
          </Text>
          <Button variant="tinted" className="rounded-full" onPress={() => web.current?.reload()}>
            Try again
          </Button>
        </View>
      )}
    />
  );
});
