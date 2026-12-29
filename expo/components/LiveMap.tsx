import { type ComponentType, forwardRef, type Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Linking, Text, TurboModuleRegistry, View } from "react-native";
import type { WebView as WebViewType, WebViewProps } from "react-native-webview";

import { liveMapPage, type MapCommand, type MapEvent, mapEvent, type MapState } from "@/lib/live-map-page";
import { walkColors } from "@/lib/theme";

// The live map is a page shown in the phone's web view. An app installed before the web view was
// added has none, so it is only loaded where the phone has it.
const WebView: ComponentType<WebViewProps & { ref?: Ref<WebViewType> }> | null = TurboModuleRegistry.get("RNCWebViewModule")
  ? (require("react-native-webview").WebView as ComponentType<WebViewProps & { ref?: Ref<WebViewType> }>)
  : null;

// The page's own address, so its requests for map tiles come from a real site.
const HOME = "https://tryslainte.ie/";

export type LiveMapHandle = { send(command: MapCommand): void };
export type LiveMapProps = { state: MapState; label: string; onEvent(event: MapEvent): void };

/** Ireland and Britain as a live map: pinch, drag and zoom from both islands down to a street. */
export const LiveMap = forwardRef<LiveMapHandle, LiveMapProps>(function LiveMap({ state, label, onEvent }, ref) {
  const web = useRef<WebViewType>(null);
  const [status, setStatus] = useState<"waiting" | "open" | "failed">("waiting");
  const latest = useRef(state);
  latest.current = state;
  const source = useMemo(() => ({ html: liveMapPage(), baseUrl: HOME }), []);

  const send = (command: MapCommand) => web.current?.injectJavaScript(`window.__cmd && window.__cmd(${JSON.stringify(command)}); true;`);
  useImperativeHandle(ref, () => ({ send }));
  useEffect(() => {
    if (status !== "waiting") send({ type: "state", ...state });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (!WebView || status === "failed") {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background px-margin">
        <Text accessibilityRole="header" className="text-center text-[20px] font-extrabold text-foreground">
          The live map can’t open here
        </Text>
        <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
          {WebView ? "This phone could not draw the map. Your walks are still listed below." : "The live map needs the newest version of the phone app. Your walks are still listed below."}
        </Text>
      </View>
    );
  }

  return (
    <View accessible={false} accessibilityLabel={label} style={{ flex: 1, backgroundColor: walkColors.sea[state.scheme] }}>
      <WebView
        ref={web}
        source={source}
        originWhitelist={["*"]}
        style={{ flex: 1, backgroundColor: walkColors.sea[state.scheme] }}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        textZoom={100}
        onMessage={(e) => {
          const event = mapEvent(e.nativeEvent.data);
          if (!event) return;
          if (event.type === "hello") {
            setStatus((s) => (s === "waiting" ? "open" : s));
            send({ type: "state", ...latest.current });
          } else if (event.type === "failed") setStatus("failed");
          else if (event.type === "link") void Linking.openURL(event.url);
          else onEvent(event);
        }}
        // The map never leaves its own page: a credit link opens in the phone's browser instead.
        onShouldStartLoadWithRequest={(r) => r.url === HOME || r.url.startsWith("about:") || !r.isTopFrame}
        // iOS can close a web view to free memory: open the map again rather than leave it blank.
        onContentProcessDidTerminate={() => web.current?.reload()}
      />
    </View>
  );
});
