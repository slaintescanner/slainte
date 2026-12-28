import { Image } from "expo-image";
import { type ReactNode, useState } from "react";
import { Text, View } from "react-native";
import Svg, { Circle, Polygon, Polyline } from "react-native-svg";

import { palette } from "@/lib/theme";
import { type Place, TILE, tilesFor, worldPx } from "@/lib/tiles";

// OpenStreetMap asks apps to say who they are when they load its tiles.
const HEADERS = { "User-Agent": "Slainte/1.0 (+https://tryslainte.ie)" };
// The street map is always light, so what is drawn on it keeps the light scheme's green.
const INK = palette.light.primary;

type Props = {
  center: Place;
  zoom: number;
  /** The walk being drawn. */
  track?: readonly Place[];
  /** Ground already claimed: each one a closed loop. */
  loops?: readonly (readonly Place[])[];
  /** Where the walk began. */
  start?: Place | null;
  /** Where the phone is now. */
  me?: Place | null;
  label: string;
  children?: ReactNode;
};

/** A street map centred on one place, with a walk and claimed ground drawn over it. */
export function TileMap({ center, zoom, track, loops, start, me, label, children }: Props) {
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const view = size ? tilesFor(center, zoom, size.w, size.h) : null;
  const at = (p: Place) => {
    const w = worldPx(p, zoom);
    return `${(w.x - (view?.originX ?? 0)).toFixed(1)},${(w.y - (view?.originY ?? 0)).toFixed(1)}`;
  };
  const dot = (p: Place) => {
    const w = worldPx(p, zoom);
    return { cx: w.x - (view?.originX ?? 0), cy: w.y - (view?.originY ?? 0) };
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      className="flex-1 overflow-hidden bg-muted"
      onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {view && size ? (
        <>
          {view.tiles.map((t) => (
            <Image
              key={t.key}
              source={{ uri: `https://tile.openstreetmap.org/${t.z}/${t.x}/${t.y}.png`, headers: HEADERS }}
              style={{ position: "absolute", left: t.left, top: t.top, width: TILE, height: TILE }}
              cachePolicy="disk"
              accessible={false}
            />
          ))}
          <Svg width={size.w} height={size.h} style={{ position: "absolute", left: 0, top: 0 }}>
            {(loops ?? []).map((loop, i) =>
              loop.length > 2 ? <Polygon key={i} points={loop.map(at).join(" ")} fill={INK} fillOpacity={0.22} stroke={INK} strokeOpacity={0.55} strokeWidth={2} strokeLinejoin="round" /> : null,
            )}
            {track && track.length > 1 ? <Polyline points={track.map(at).join(" ")} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /> : null}
            {start ? <Circle {...dot(start)} r={7} fill={palette.light.card} stroke={INK} strokeWidth={3} /> : null}
            {me ? (
              <>
                <Circle {...dot(me)} r={16} fill={INK} fillOpacity={0.18} />
                <Circle {...dot(me)} r={8} fill={INK} stroke={palette.light.card} strokeWidth={3} />
              </>
            ) : null}
          </Svg>
        </>
      ) : null}
      <View className="absolute bottom-0 left-0 rounded-tr-[8px] px-stack py-inline" style={{ backgroundColor: "rgba(255,255,255,0.8)" }}>
        <Text className="text-[11px]" style={{ color: palette.light.foreground }}>
          © OpenStreetMap contributors
        </Text>
      </View>
      {children}
    </View>
  );
}
