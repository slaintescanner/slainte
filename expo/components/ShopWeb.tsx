import { type ComponentType, forwardRef, type Ref, useImperativeHandle, useRef } from "react";
import { Platform, Text, TurboModuleRegistry, View } from "react-native";
import type { WebView as WebViewType, WebViewNavigation, WebViewProps } from "react-native-webview";

import { Button } from "@/components/ui/Button";

// The shop's own site needs the phone's web view. It is missing in Quick view and in an app
// installed before this was added, so it is only loaded where the phone has it.
const available = Platform.OS !== "web" && !!TurboModuleRegistry.get("RNCWebViewModule");
type WebViewComponent = ComponentType<WebViewProps & { ref?: Ref<WebViewType> }>;
const WebView: WebViewComponent | null = available
  ? (require("react-native-webview").WebView as WebViewComponent)
  : null;

export const shopWebAvailable = available;

export type ShopWebHandle = { goBack(): void; reload(): void };
export type ShopPage = { url: string; canGoBack: boolean; loading: boolean };

type Props = { url: string; onPage(page: ShopPage): void };

/** The retailer's real website, untouched: its own pages, basket and checkout. */
export const ShopWeb = forwardRef<ShopWebHandle, Props>(function ShopWeb({ url, onPage }, ref) {
  const web = useRef<WebViewType>(null);
  useImperativeHandle(ref, () => ({
    goBack: () => web.current?.goBack(),
    reload: () => web.current?.reload(),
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
