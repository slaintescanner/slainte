import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Text, View } from "react-native";

import { liveMapPage, type MapCommand, mapEvent } from "@/lib/live-map-page";
import { walkColors } from "@/lib/theme";

import type { LiveMapHandle, LiveMapProps } from "./LiveMap";

export type { LiveMapHandle, LiveMapProps };

/** Quick view's copy of the live map: the same page as the phone shows, in a frame. */
export const LiveMap = forwardRef<LiveMapHandle, LiveMapProps>(function LiveMap({ state, label, onEvent }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const [status, setStatus] = useState<"waiting" | "open" | "failed">("waiting");
  const latest = useRef({ state, onEvent });
  latest.current = { state, onEvent };
  const html = useMemo(() => liveMapPage(), []);

  const send = (command: MapCommand) => frame.current?.contentWindow?.postMessage(JSON.stringify(command), "*");
  useImperativeHandle(ref, () => ({ send }));
  useEffect(() => {
    if (status !== "waiting") send({ type: "state", ...state });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const event = mapEvent(e.data);
      if (!event) return;
      if (event.type === "hello") {
        setStatus((s) => (s === "waiting" ? "open" : s));
        send({ type: "state", ...latest.current.state });
      } else if (event.type === "failed") setStatus("failed");
      else if (event.type === "link") window.open(event.url, "_blank", "noopener");
      else latest.current.onEvent(event);
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, []);

  if (status === "failed") {
    return (
      <View className="flex-1 items-center justify-center gap-stack bg-background px-margin">
        <Text accessibilityRole="header" className="text-center text-[20px] font-extrabold text-foreground">
          The live map can’t open here
        </Text>
        <Text className="text-center text-[16px] text-muted-foreground" style={{ lineHeight: 22 }}>
          This browser could not draw the map. Your walks are still listed below.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: walkColors.sea[state.scheme] }}>
      {createElement("iframe", {
        ref: frame,
        srcDoc: html,
        title: label,
        "data-testid": "live-map",
        style: { border: 0, width: "100%", height: "100%", display: "block" },
      })}
    </View>
  );
});
