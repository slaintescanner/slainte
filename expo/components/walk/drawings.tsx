import { useState } from "react";
import { Text, View } from "react-native";
import Svg, { Circle, Path, Polyline } from "react-native-svg";

import { hairline, useAppColorScheme, useThemeColors, walkColors } from "@/lib/theme";

/** A walk's shape on a patch of the map's own land colour: its line only, not a street map. */
export function RouteThumb({ path, loop, width, height, radius = 14 }: { path: number[][]; loop: boolean; width: number; height: number; radius?: number }) {
  const scheme = useAppColorScheme();
  const c = useThemeColors();
  const pad = Math.max(6, Math.min(width, height) * 0.16);
  let points = "";
  if (path.length > 1) {
    const midLat = path.reduce((sum, p) => sum + (p[0] ?? 0), 0) / path.length;
    const k = Math.cos((midLat * Math.PI) / 180);
    const xs = path.map((p) => (p[1] ?? 0) * k);
    const ys = path.map((p) => -(p[0] ?? 0));
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const scale = Math.min((width - 2 * pad) / Math.max(maxX - minX, 1e-9), (height - 2 * pad) / Math.max(maxY - minY, 1e-9));
    const ox = (width - (maxX - minX) * scale) / 2;
    const oy = (height - (maxY - minY) * scale) / 2;
    points = xs.map((x, i) => `${(ox + (x - minX) * scale).toFixed(1)},${(oy + (ys[i]! - minY) * scale).toFixed(1)}`).join(" ");
  }
  const ink = loop ? (scheme === "dark" ? "#4fae5c" : walkColors.loop) : walkColors.accent;
  return (
    <View accessible={false} style={{ width, height, borderRadius: radius, overflow: "hidden", backgroundColor: walkColors.land[scheme], borderWidth: hairline, borderColor: c.border }}>
      {points ? (
        <Svg width={width} height={height}>
          {loop ? null : <Polyline points={points} fill="none" stroke={scheme === "dark" ? "#0c120c" : "#2f7d1f"} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />}
          <Polyline points={points} fill={loop ? ink : "none"} fillOpacity={loop ? 0.22 : 0} stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      ) : null}
    </View>
  );
}

/** How far this week has come towards the goal. */
export function GoalRing({ part, size = 96 }: { part: number; size?: number }) {
  const c = useThemeColors();
  const stroke = Math.round(size * 0.11);
  const r = (size - stroke) / 2;
  const round = 2 * Math.PI * r;
  const shown = Math.max(0, Math.min(1, part));
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${Math.round(part * 100)} percent of this week's goal`} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.muted} strokeWidth={stroke} fill="none" />
        {shown > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={walkColors.accent}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${round * shown} ${round}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      <Text className="font-extrabold text-primary dark:text-foreground" style={{ fontSize: Math.round(size * 0.24), fontVariant: ["tabular-nums"] }}>
        {Math.round(part * 100)}%
      </Text>
    </View>
  );
}

/** Height along a walk. `profile` is [metres walked, metres above sea level]. */
export function ElevationChart({ profile, height = 120 }: { profile: number[][]; height?: number }) {
  const c = useThemeColors();
  const [width, setWidth] = useState(0);
  const left = 44;
  const bottom = 22;
  const alts = profile.map((p) => p[1] ?? 0);
  const low = Math.floor(Math.min(...alts) / 10) * 10;
  const high = Math.max(low + 20, Math.ceil(Math.max(...alts) / 10) * 10);
  const total = profile[profile.length - 1]?.[0] ?? 0;
  const w = Math.max(0, width - left - 4);
  const h = height - bottom - 6;
  const x = (d: number) => left + (total ? (d / total) * w : 0);
  const y = (a: number) => 6 + h - ((a - low) / (high - low)) * h;
  const line = profile.map((p, i) => `${i ? "L" : "M"}${x(p[0] ?? 0).toFixed(1)},${y(p[1] ?? 0).toFixed(1)}`).join(" ");
  const km = (m: number) => `${(m / 1000).toFixed(1)} km`;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Height along the walk, from ${Math.round(Math.min(...alts))} to ${Math.round(Math.max(...alts))} metres above sea level`}
      style={{ height }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 && profile.length > 1 ? (
        <>
          <Svg width={width} height={height} style={{ position: "absolute" }}>
            <Path d={`${line} L${x(total).toFixed(1)},${(6 + h).toFixed(1)} L${left},${(6 + h).toFixed(1)} Z`} fill={walkColors.accent} fillOpacity={0.28} />
            <Path d={line} fill="none" stroke={walkColors.accent} strokeWidth={2} strokeLinejoin="round" />
            <Path d={`M${left},${6 + h} L${width - 4},${6 + h}`} stroke={c.border} strokeWidth={1} />
          </Svg>
          <Text className="absolute left-0 text-[12px] text-muted-foreground" style={{ top: 0 }}>{high} m</Text>
          <Text className="absolute left-0 text-[12px] text-muted-foreground" style={{ top: h - 4 }}>{low} m</Text>
          <Text className="absolute bottom-0 text-[12px] text-muted-foreground" style={{ left }}>0 km</Text>
          <Text className="absolute bottom-0 right-[4px] text-[12px] text-muted-foreground">{km(total)}</Text>
        </>
      ) : null}
    </View>
  );
}
