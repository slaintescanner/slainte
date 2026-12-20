import { type ComponentType, forwardRef, type Ref, useImperativeHandle, useRef } from "react";
import { Platform, Text, TurboModuleRegistry, View } from "react-native";
import type { WebView as WebViewType, WebViewMessageEvent, WebViewNavigation, WebViewProps } from "react-native-webview";

import { Button } from "@/components/ui/Button";
import { COLLECT_SHOP_PAGE } from "@/lib/shop-collect";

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
  /** Ask the open page for its product details; the answer arrives through onDetails. */
  readDetails(): void;
};
export type ShopPage = { url: string; canGoBack: boolean; loading: boolean };
/** What the open page states about its product: read only, the page is not changed. */
export type ShopPageDetails = { url: string; name: string; brand: string; gtins: string[]; text: string };

type Props = { url: string; onPage(page: ShopPage): void; onDetails(details: ShopPageDetails): void };

function detailsFrom(data: string): ShopPageDetails | null {
  try {
    const d = JSON.parse(data) as Record<string, unknown>;
    if (d["slainte"] !== 1 || typeof d["url"] !== "string") return null;
    const text = (v: unknown) => (typeof v === "string" ? v : "");
    const gtins = Array.isArray(d["gtins"]) ? d["gtins"].filter((g): g is string => typeof g === "string") : [];
    return { url: d["url"], name: text(d["name"]), brand: text(d["brand"]), gtins, text: text(d["text"]) };
  } catch {
    return null;
  }
}

/** The retailer's real website, untouched: its own pages, basket and checkout. */
export const ShopWeb = forwardRef<ShopWebHandle, Props>(function ShopWeb({ url, onPage, onDetails }, ref) {
  const web = useRef<WebViewType>(null);
  useImperativeHandle(ref, () => ({
    goBack: () => web.current?.goBack(),
    reload: () => web.current?.reload(),
    readDetails: () => web.current?.injectJavaScript(COLLECT_SHOP_PAGE),
  }));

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
      onMessage={(e: WebViewMessageEvent) => {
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
